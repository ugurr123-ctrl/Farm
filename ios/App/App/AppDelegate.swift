import UIKit
import Capacitor
import HealthKit
import UserNotifications
import Security
import CoreFoundation

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // Override point for customization after application launch.
        return true
    }

    func applicationWillResignActive(_ application: UIApplication) {
        // Sent when the application is about to move from active to inactive state. This can occur for certain types of temporary interruptions (such as an incoming phone call or SMS message) or when the user quits the application and it begins the transition to the background state.
        // Use this method to pause ongoing tasks, disable timers, and invalidate graphics rendering callbacks. Games should use this method to pause the game.
    }

    func applicationDidEnterBackground(_ application: UIApplication) {
        // Use this method to release shared resources, save user data, invalidate timers, and store enough application state information to restore your application to its current state in case it is terminated later.
        // If your application supports background execution, this method is called instead of applicationWillTerminate: when the user quits.
    }

    func applicationWillEnterForeground(_ application: UIApplication) {
        // Called as part of the transition from the background to the active state; here you can undo many of the changes made on entering the background.
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        // Restart any tasks that were paused (or not yet started) while the application was inactive. If the application was previously in the background, optionally refresh the user interface.
    }

    func applicationWillTerminate(_ application: UIApplication) {
        // Called when the application is about to terminate. Save data if appropriate. See also applicationDidEnterBackground:.
    }

    func application(_ application: UIApplication,
                     configurationForConnecting connectingSceneSession: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: "Default Configuration",
                                          sessionRole: connectingSceneSession.role)
        config.delegateClass = SceneDelegate.self
        return config
    }
}

// Register the first-party, read-only bridge for both scene and storyboard launches.
@objc(FamivelleBridgeViewController)
final class FamivelleBridgeViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(FamivelleHealthPlugin())
        bridge?.registerPluginInstance(FamivelleCloudPlugin())
        let doseNotifications = FamivelleDoseNotificationsPlugin()
        bridge?.registerPluginInstance(doseNotifications)
        bridge?.notificationRouter.localNotificationHandler = doseNotifications
    }
}

@objc(FamivelleHealthPlugin)
final class FamivelleHealthPlugin: CAPPlugin, CAPBridgedPlugin {
    let identifier = "FamivelleHealthPlugin"
    let jsName = "FamivelleHealth"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "availability", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "askToRead", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "snapshot", returnType: CAPPluginReturnPromise)
    ]

    private let store = HKHealthStore()
    private let measurements: [(String, HKQuantityTypeIdentifier, HKUnit)] = [
        ("heart_rate", .heartRate, HKUnit.count().unitDivided(by: .minute())),
        ("weight", .bodyMass, .gramUnit(with: .kilo)),
        ("blood_glucose", .bloodGlucose, HKUnit.gramUnit(with: .milli).unitDivided(by: .literUnit(with: .deci))),
        ("temperature", .bodyTemperature, .degreeCelsius())
    ]

    @objc func availability(_ call: CAPPluginCall) {
        call.resolve(["available": HKHealthStore.isHealthDataAvailable()])
    }

    @objc func askToRead(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable() else { call.reject("HealthKit unavailable"); return }
        let ids: [HKQuantityTypeIdentifier] = [.stepCount, .bloodPressureSystolic, .bloodPressureDiastolic]
        // Authorize the pressure quantities; HealthKit does not authorize correlations directly.
        let read = Set<HKObjectType>((ids + measurements.map { $0.1 }).compactMap { HKObjectType.quantityType(forIdentifier: $0) as HKObjectType? })
        DispatchQueue.main.async {
            self.store.requestAuthorization(toShare: [], read: read) { completed, _ in
                // Completion is not proof of access. Empty reads may mean no data or denied permission.
                if completed { call.resolve() } else { call.reject("HealthKit request not completed") }
            }
        }
    }

    @objc func snapshot(_ call: CAPPluginCall) {
        guard HKHealthStore.isHealthDataAvailable() else { call.reject("HealthKit unavailable"); return }
        Task {
            let now = Date()
            let calendar = Calendar.current
            let midnight = calendar.startOfDay(for: now)
            let start = calendar.date(byAdding: .day, value: -30, to: now) ?? now.addingTimeInterval(-2_592_000)
            let recent = HKQuery.predicateForSamples(withStart: start, end: now, options: .strictStartDate)
            let today = HKQuery.predicateForSamples(withStart: midnight, end: now, options: .strictStartDate)
            let date = ISO8601DateFormatter()
            var result: [String: [String: Any]] = [:]
            if let steps = HKObjectType.quantityType(forIdentifier: .stepCount),
               let count = await stepTotal(steps, predicate: today), count.isFinite {
                result["steps"] = ["value": count, "date": date.string(from: now)]
            }
            for (name, identifier, unit) in measurements {
                if let type = HKObjectType.quantityType(forIdentifier: identifier),
                   let reading = await latest(type, predicate: recent) as? HKQuantitySample {
                    let value = reading.quantity.doubleValue(for: unit)
                    if value.isFinite { result[name] = ["value": value, "date": date.string(from: reading.endDate)] }
                }
            }
            if let type = HKObjectType.correlationType(forIdentifier: .bloodPressure),
               let reading = await latest(type, predicate: recent) as? HKCorrelation,
               let systolicType = HKObjectType.quantityType(forIdentifier: .bloodPressureSystolic),
               let diastolicType = HKObjectType.quantityType(forIdentifier: .bloodPressureDiastolic),
               let systolic = reading.objects(for: systolicType).first as? HKQuantitySample,
               let diastolic = reading.objects(for: diastolicType).first as? HKQuantitySample {
                // Keep both values from one HealthKit reading; never pair independent samples.
                let a = systolic.quantity.doubleValue(for: .millimeterOfMercury())
                let b = diastolic.quantity.doubleValue(for: .millimeterOfMercury())
                if a.isFinite && b.isFinite {
                    result["blood_pressure"] = ["value": a, "secondary": b, "date": date.string(from: reading.endDate)]
                }
            }
            call.resolve(["readings": result])
        }
    }

    private func latest(_ type: HKSampleType, predicate: NSPredicate) async -> HKSample? {
        await withCheckedContinuation { continuation in
            store.execute(HKSampleQuery(sampleType: type, predicate: predicate, limit: 1,
                sortDescriptors: [NSSortDescriptor(key: HKSampleSortIdentifierEndDate, ascending: false)]) { _, samples, _ in
                continuation.resume(returning: samples?.first)
            })
        }
    }

    private func stepTotal(_ type: HKQuantityType, predicate: NSPredicate) async -> Double? {
        await withCheckedContinuation { continuation in
            store.execute(HKStatisticsQuery(quantityType: type, quantitySamplePredicate: predicate,
                options: .cumulativeSum) { _, statistics, _ in
                continuation.resume(returning: statistics?.sumQuantity()?.doubleValue(for: .count()))
            })
        }
    }
}

@objc(FamivelleDoseNotificationsPlugin)
final class FamivelleDoseNotificationsPlugin: CAPPlugin, CAPBridgedPlugin, NotificationHandlerProtocol {
    let identifier = "FamivelleDoseNotificationsPlugin"
    let jsName = "FamivelleDoseNotifications"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "permission", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "ask", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "reconcile", returnType: CAPPluginReturnPromise)
    ]
    private let center = UNUserNotificationCenter.current()
    private let prefix = "famivelle-dose-"

    private func permissionStatus() async -> String {
        let settings = await center.notificationSettings()
        switch settings.authorizationStatus {
        case .authorized, .provisional, .ephemeral: return "allowed"
        case .notDetermined: return "prompt"
        default: return "blocked"
        }
    }

    @objc func permission(_ call: CAPPluginCall) {
        Task { call.resolve(["status": await permissionStatus()]) }
    }

    @objc func ask(_ call: CAPPluginCall) {
        Task {
            do {
                if await permissionStatus() == "prompt" {
                    _ = try await center.requestAuthorization(options: [.alert, .sound])
                }
                call.resolve(["status": await permissionStatus()])
            } catch {
                call.reject("Notification authorization failed")
            }
        }
    }

    // JS serializes reconciliation. Only the app-owned dose identifiers are changed.
    @objc func reconcile(_ call: CAPPluginCall) {
        let times = call.getArray("times", NSNumber.self) ?? []
        let title = call.getString("title") ?? "Famivelle"
        let body = call.getString("body") ?? "Check your medication schedule"
        let disabled = call.getBool("disabled") ?? true
        Task {
            let permission = await permissionStatus()
            let owned = await center.pendingNotificationRequests().filter { $0.identifier.hasPrefix(prefix) }
            if disabled || permission != "allowed" {
                center.removePendingNotificationRequests(withIdentifiers: owned.map(\.identifier))
                let delivered = await center.deliveredNotifications().filter { $0.request.identifier.hasPrefix(prefix) }
                center.removeDeliveredNotifications(withIdentifiers: delivered.map { $0.request.identifier })
                call.resolve()
                return
            }

            let now = Date().timeIntervalSince1970
            let seconds = Set(times.compactMap { input -> Int64? in
                let time = input.doubleValue / 1_000
                guard time.isFinite, time > now, time < now + (15 * 86_400) else { return nil }
                return Int64(ceil(time))
            }).sorted().prefix(60)
            let desiredIDs = Set(seconds.map { prefix + String($0) })
            let outdated = owned.filter { !desiredIDs.contains($0.identifier) }
            center.removePendingNotificationRequests(withIdentifiers: outdated.map(\.identifier))
            let existing = Dictionary(uniqueKeysWithValues: owned.map { ($0.identifier, $0) })
            do {
                for time in seconds {
                    let id = prefix + String(time)
                    if let prior = existing[id], prior.content.title == title, prior.content.body == body { continue }
                    let delay = Double(time) - Date().timeIntervalSince1970
                    if delay < 1 { continue }
                    let content = UNMutableNotificationContent()
                    content.title = title
                    content.body = body
                    content.sound = .default
                    let trigger = UNTimeIntervalNotificationTrigger(timeInterval: delay, repeats: false)
                    try await center.add(UNNotificationRequest(identifier: id, content: content, trigger: trigger))
                }
                call.resolve()
            } catch {
                call.reject("Unable to finish updating medication notifications")
            }
        }
    }

    func willPresent(notification: UNNotification) -> UNNotificationPresentationOptions {
        return notification.request.identifier.hasPrefix(prefix) ? [.banner, .sound] : []
    }

    func didReceive(response: UNNotificationResponse) {
        // Opening the app never records an intake.
    }
}


// Inactive until a reviewed build supplies FamivelleAPIOrigin. The bridge
// holds sessions only in device-bound Keychain and never exports auth tokens.
private enum FamivelleCloudError: Error {
    case notConfigured, invalidInput, noSession, keychain, network, malformedResponse
    case http(Int)
    var safeMessage: String {
        switch self {
        case .notConfigured: return "not_configured"
        case .invalidInput: return "invalid_input"
        case .noSession: return "no_session"
        case .keychain: return "keychain_error"
        case .network: return "network_error"
        case .malformedResponse: return "invalid_response"
        case .http(let status): return "http_error (\(status))"
        }
    }
}
private struct FamivelleCloudSession: Codable {
    let origin: String
    let userId: String
    let accessToken: String
    let refreshToken: String
    let expiresAt: TimeInterval
}
private struct FamivelleCloudReply {
    let status: Int
    let data: Data
}
private final class FamivelleNoRedirect: NSObject, URLSessionTaskDelegate {
    func urlSession(_ session: URLSession, task: URLSessionTask,
                    willPerformHTTPRedirection response: HTTPURLResponse,
                    newRequest request: URLRequest,
                    completionHandler: @escaping (URLRequest?) -> Void) {
        completionHandler(nil)
    }
}
private final class FamivelleReplyBox: @unchecked Sendable {
    private let lock = NSLock()
    private var value: Result<FamivelleCloudReply, FamivelleCloudError>?
    func put(_ result: Result<FamivelleCloudReply, FamivelleCloudError>) {
        lock.lock()
        value = result
        lock.unlock()
    }
    func get() -> Result<FamivelleCloudReply, FamivelleCloudError>? {
        lock.lock()
        defer { lock.unlock() }
        return value
    }
}

@objc(FamivelleCloudPlugin)
final class FamivelleCloudPlugin: CAPPlugin, CAPBridgedPlugin {
    let identifier = "FamivelleCloudPlugin"
    let jsName = "FamivelleCloud"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "availability", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "requestEmailOtp", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "verifyEmailOtp", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "identity", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "request", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "logout", returnType: CAPPluginReturnPromise),
    ]
    // All Keychain and refresh operations are serialized. The worker never
    // blocks the UI queue and a timed-out HTTP operation cannot update session.
    private let worker = DispatchQueue(label: "com.ugurbilgin.famivelle.cloud")
    private let routes: Set<String> = [
        "/rest/v1/rpc/fv_create_family", "/rest/v1/rpc/fv_create_invite",
        "/rest/v1/rpc/fv_accept_invite", "/rest/v1/rpc/fv_leave_family",
        "/rest/v1/rpc/fv_set_all_sharing", "/rest/v1/rpc/fv_delete_account", "/rest/v1/fv_medication_plans",
        "/rest/v1/fv_dose_logs", "/rest/v1/fv_groups", "/rest/v1/fv_members", "/rest/v1/fv_shares"
    ]
    private let queryKeys: Set<String> = ["select","family_id","owner_id","id","offset","limit","order"]

    private func configuredOrigin() throws -> String {
        guard let raw = Bundle.main.object(forInfoDictionaryKey: "FamivelleAPIOrigin") as? String,
              let c = URLComponents(string: raw), c.scheme == "https",
              let host = c.host, !host.isEmpty, c.user == nil, c.password == nil,
              c.query == nil, c.fragment == nil, c.path.isEmpty || c.path == "/",
              c.port == nil || c.port == 443 else { throw FamivelleCloudError.notConfigured }
        // Normalize default port; no user input can select a different host.
        var base = URLComponents()
        base.scheme = "https"
        base.host = host
        guard let origin = base.url?.absoluteString else { throw FamivelleCloudError.notConfigured }
        return origin.hasSuffix("/") ? String(origin.dropLast()) : origin
    }
    private func origin(_ call: CAPPluginCall) throws -> String {
        let expected = try configuredOrigin()
        guard call.getString("origin") == expected else { throw FamivelleCloudError.notConfigured }
        return expected
    }
    private func email(_ call: CAPPluginCall) throws -> String {
        guard let e = call.getString("email")?.trimmingCharacters(in: .whitespacesAndNewlines),
              e.count <= 254, e.range(of: #"^[^\s@]+@[^\s@]+\.[^\s@]+$"#, options: .regularExpression) != nil,
              e.unicodeScalars.allSatisfy({ !CharacterSet.controlCharacters.contains($0) }) else {
            throw FamivelleCloudError.invalidInput
        }
        return e
    }
    private func validAccessToken(_ token: String) -> Bool {
        token.utf8.count <= 8192 && token.trimmingCharacters(in:.whitespacesAndNewlines) == token &&
        token.range(of: #"^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$"#, options: .regularExpression) != nil
    }
    private func validRefreshToken(_ token: String) -> Bool {
        !token.isEmpty && token.utf8.count <= 4096 && token.utf8.allSatisfy { $0 >= 33 && $0 <= 126 }
    }
    private var keychainQuery: [String:Any] {
        [kSecClass as String: kSecClassGenericPassword,
         kSecAttrService as String: "com.ugurbilgin.famivelle.cloud",
         kSecAttrAccount as String: "email-session-v1",
         kSecAttrSynchronizable as String: false]
    }
    private func loadSession() throws -> FamivelleCloudSession? {
        var q = keychainQuery
        q[kSecReturnData as String] = true
        q[kSecMatchLimit as String] = kSecMatchLimitOne
        var result: CFTypeRef?
        let status = SecItemCopyMatching(q as CFDictionary, &result)
        if status == errSecItemNotFound { return nil }
        guard status == errSecSuccess, let data = result as? Data,
              let s = try? JSONDecoder().decode(FamivelleCloudSession.self, from: data),
              UUID(uuidString:s.userId) != nil, validAccessToken(s.accessToken),
              validRefreshToken(s.refreshToken), s.expiresAt.isFinite else { throw FamivelleCloudError.keychain }
        return s
    }
    private func saveSession(_ session: FamivelleCloudSession) throws {
        guard let bytes = try? JSONEncoder().encode(session) else { throw FamivelleCloudError.keychain }
        let update = [kSecValueData as String: bytes]
        let status = SecItemUpdate(keychainQuery as CFDictionary, update as CFDictionary)
        if status == errSecSuccess { return }
        guard status == errSecItemNotFound else { throw FamivelleCloudError.keychain }
        var q = keychainQuery
        q[kSecValueData as String] = bytes
        q[kSecAttrAccessible as String] = kSecAttrAccessibleWhenUnlockedThisDeviceOnly
        guard SecItemAdd(q as CFDictionary,nil) == errSecSuccess else { throw FamivelleCloudError.keychain }
    }
    private func clearSession() throws {
        let status = SecItemDelete(keychainQuery as CFDictionary)
        guard status == errSecSuccess || status == errSecItemNotFound else { throw FamivelleCloudError.keychain }
    }
    private func json(_ body: [String:Any]) throws -> Data {
        guard JSONSerialization.isValidJSONObject(body),
              let data = try? JSONSerialization.data(withJSONObject: body),
              data.count <= 16_384 else { throw FamivelleCloudError.invalidInput }
        return data
    }
    private func replyObject(_ reply: FamivelleCloudReply) throws -> [String:Any] {
        guard let payload = (try? JSONSerialization.jsonObject(with: reply.data)) as? [String:Any] else {
            throw FamivelleCloudError.malformedResponse
        }
        return payload
    }
    private func requireSuccess(_ reply: FamivelleCloudReply) throws {
        guard (200..<300).contains(reply.status) else { throw FamivelleCloudError.http(reply.status) }
    }
    private func authenticatedSession(_ reply: FamivelleCloudReply, origin: String, expectedUserId: String? = nil) throws -> FamivelleCloudSession {
        try requireSuccess(reply)
        let payload = try replyObject(reply)
        guard let access = payload["access_token"] as? String, validAccessToken(access),
              let refresh = payload["refresh_token"] as? String, validRefreshToken(refresh),
              let user = payload["user"] as? [String:Any], let id = user["id"] as? String,
              let uuid = UUID(uuidString:id), let expiry = payload["expires_in"] as? Double,
              expiry.isFinite, expiry >= 1, expiry <= 604800, expiry.rounded(.down) == expiry else {
            throw FamivelleCloudError.malformedResponse
        }
        let userId = uuid.uuidString.lowercased()
        if let expected = expectedUserId, expected != userId { throw FamivelleCloudError.malformedResponse }
        return FamivelleCloudSession(origin:origin,userId:userId,accessToken:access,
                                    refreshToken:refresh,expiresAt:Date().timeIntervalSince1970+expiry)
    }
    private func send(_ base: String, path: String, query: [URLQueryItem] = [],
                      method: String = "POST", bearer: String? = nil,
                      body: Data? = nil, representation: Bool = false) throws -> FamivelleCloudReply {
        guard var components = URLComponents(string:base) else { throw FamivelleCloudError.notConfigured }
        components.path = path
        if !query.isEmpty { components.queryItems = query }
        guard let url = components.url else { throw FamivelleCloudError.invalidInput }
        var req = URLRequest(url:url,cachePolicy:.reloadIgnoringLocalCacheData,timeoutInterval:15)
        req.httpMethod = method
        req.httpShouldHandleCookies = false
        req.setValue("application/json",forHTTPHeaderField:"Accept")
        req.setValue("1",forHTTPHeaderField:"X-Famivelle-Native")
        if let bearer = bearer { req.setValue("Bearer "+bearer,forHTTPHeaderField:"Authorization") }
        if let body = body { req.httpBody = body; req.setValue("application/json",forHTTPHeaderField:"Content-Type") }
        if representation { req.setValue("return=representation",forHTTPHeaderField:"Prefer") }
        let config = URLSessionConfiguration.ephemeral
        config.httpCookieStorage = nil
        config.httpShouldSetCookies = false
        config.urlCache = nil
        config.timeoutIntervalForRequest = 15
        config.timeoutIntervalForResource = 17
        let network = URLSession(configuration:config,delegate:FamivelleNoRedirect(),delegateQueue:nil)
        let done = DispatchSemaphore(value:0)
        let box = FamivelleReplyBox()
        let task = network.dataTask(with:req) { data,response,error in
            defer { done.signal() }
            guard error == nil, let http = response as? HTTPURLResponse else {
                box.put(.failure(.network)); return
            }
            let bytes = data ?? Data()
            guard bytes.count <= 1_048_576 else { box.put(.failure(.malformedResponse)); return }
            box.put(.success(FamivelleCloudReply(status:http.statusCode,data:bytes)))
        }
        task.resume()
        guard done.wait(timeout:.now()+18) == .success else {
            task.cancel()
            network.invalidateAndCancel()
            throw FamivelleCloudError.network
        }
        network.finishTasksAndInvalidate()
        guard let result = box.get() else { throw FamivelleCloudError.network }
        return try result.get()
    }
    private func usableSession(origin: String) throws -> FamivelleCloudSession {
        guard let s = try loadSession(), s.origin == origin else { throw FamivelleCloudError.noSession }
        if s.expiresAt > Date().timeIntervalSince1970+30 { return s }
        let response = try send(origin,path:"/auth/v1/token",
                                query:[URLQueryItem(name:"grant_type",value:"refresh_token")],
                                body:try json(["refresh_token":s.refreshToken]))
        if response.status == 400 || response.status == 401 {
            try clearSession()
            throw FamivelleCloudError.noSession
        }
        let next = try authenticatedSession(response,origin:origin,expectedUserId:s.userId)
        try saveSession(next)
        return next
    }
    private func perform(_ call: CAPPluginCall, work: @escaping () throws -> [String:Any]) {
        worker.async {
            do { call.resolve(try work()) }
            catch let e as FamivelleCloudError { call.reject(e.safeMessage) }
            catch { call.reject("cloud_operation_failed") }
        }
    }

    @objc func availability(_ call: CAPPluginCall) {
        guard let configured=try? configuredOrigin(), call.getString("origin")==nil || call.getString("origin")==configured else {
            call.resolve(["available":false]); return
        }
        call.resolve(["available":true,"origin":configured])
    }
    @objc func requestEmailOtp(_ call: CAPPluginCall) {
        perform(call) {
            let base = try self.origin(call)
            let email = try self.email(call)
            guard let create = call.getBool("createUser"), try self.loadSession() == nil else {
                throw FamivelleCloudError.invalidInput
            }
            let reply = try self.send(base,path:"/auth/v1/otp",body:try self.json(["email":email,"create_user":create]))
            try self.requireSuccess(reply)
            if !reply.data.isEmpty { _ = try self.replyObject(reply) }
            return ["requested":true]
        }
    }
    @objc func verifyEmailOtp(_ call: CAPPluginCall) {
        perform(call) {
            let base = try self.origin(call), email = try self.email(call)
            guard let token = call.getString("token"), token.utf8.count == 6,
                  token.range(of:#"^[0-9]{6}$"#,options:.regularExpression) != nil,
                  try self.loadSession() == nil else { throw FamivelleCloudError.invalidInput }
            let reply = try self.send(base,path:"/auth/v1/verify",body:try self.json(["email":email,"token":token,"type":"email"]))
            let verified = try self.authenticatedSession(reply,origin:base)
            try self.saveSession(verified)
            return ["userId":verified.userId]
        }
    }
    @objc func identity(_ call: CAPPluginCall) {
        perform(call) {
            let base = try self.origin(call)
            if try self.loadSession() == nil { return ["authenticated":false] }
            let s = try self.usableSession(origin:base)
            return ["authenticated":true,"userId":s.userId]
        }
    }
    private func validatedQuery(_ items:[URLQueryItem], path:String, method:String, ownerId:String) throws {
        let names=items.map(\.name)
        guard names.allSatisfy({queryKeys.contains($0)}), Set(names).count == names.count,
              items.allSatisfy({$0.value != nil}) else { throw FamivelleCloudError.invalidInput }
        if path.hasPrefix("/rest/v1/rpc/") {
            guard method=="POST", items.isEmpty else { throw FamivelleCloudError.invalidInput }
            return
        }
        let q=Dictionary(uniqueKeysWithValues:items.map{($0.name,$0.value ?? "")})
        if path=="/rest/v1/fv_groups" {
            guard method=="GET",q.count==3,q["select"]=="id,title",q["order"]=="id.asc",q["limit"]=="100" else { throw FamivelleCloudError.invalidInput }
            return
        }
        if path=="/rest/v1/fv_members" || path=="/rest/v1/fv_shares" {
            guard method=="GET",let family=q["family_id"],family.hasPrefix("eq."),UUID(uuidString:String(family.dropFirst(3))) != nil else { throw FamivelleCloudError.invalidInput }
            if path=="/rest/v1/fv_members" {
                guard q.count==4,q["select"]=="family_id,user_id,nickname,role",q["order"]=="user_id.asc",q["limit"]=="100" else { throw FamivelleCloudError.invalidInput }
            } else {
                guard q.count==5,q["select"]=="family_id,owner_id,viewer_id,kind",q["owner_id"]=="eq."+ownerId,q["order"]=="viewer_id.asc,kind.asc",q["limit"]=="200" else { throw FamivelleCloudError.invalidInput }
            }
            return
        }
        let columns = path=="/rest/v1/fv_medication_plans"
            ? "id,family_id,owner_id,name,medication_label,schedule_type,times,weekdays"
            : "id,family_id,owner_id,plan_id,local_day,scheduled_at,status,recorded_at"
        guard q["select"]==columns else { throw FamivelleCloudError.invalidInput }
        if method=="POST" {
            guard q.count==1 else { throw FamivelleCloudError.invalidInput }
            return
        }
        guard let owner=q["owner_id"], owner.hasPrefix("eq."), UUID(uuidString:String(owner.dropFirst(3))) != nil,
              (method=="GET" || owner=="eq."+ownerId), let family=q["family_id"], family.hasPrefix("eq."),
              UUID(uuidString:String(family.dropFirst(3))) != nil else { throw FamivelleCloudError.invalidInput }
        if let id=q["id"] {
            guard q.count==4,id.hasPrefix("eq."),UUID(uuidString:String(id.dropFirst(3))) != nil else {
                throw FamivelleCloudError.invalidInput
            }
        } else {
            // Mutations must identify exactly one row; no unscoped deletes.
            guard method=="GET", q.count==6, q["order"]=="id.asc",
                  let offset=q["offset"].flatMap({Int($0)}), offset>=0,
                  let limit=q["limit"].flatMap({Int($0)}), (1...200).contains(limit) else {
                throw FamivelleCloudError.invalidInput
            }
        }
    }
    private func validatedBody(_ data: Data, path:String, method:String) throws {
        guard let dict=(try? JSONSerialization.jsonObject(with:data)) as? [String:Any] else {
            throw FamivelleCloudError.invalidInput
        }
        let expected:Set<String>
        switch path {
        case "/rest/v1/rpc/fv_create_family": expected=["group_title","my_nickname"]
        case "/rest/v1/rpc/fv_create_invite","/rest/v1/rpc/fv_leave_family": expected=["group_id"]
        case "/rest/v1/rpc/fv_accept_invite": expected=["invitation","my_nickname"]
        case "/rest/v1/rpc/fv_delete_account":
            guard let confirmation=dict["confirm_delete"] as? NSNumber,
                  CFGetTypeID(confirmation)==CFBooleanGetTypeID(), confirmation.boolValue else { throw FamivelleCloudError.invalidInput }
            expected=["confirm_delete"]
        case "/rest/v1/rpc/fv_set_all_sharing": expected=["group_id","recipient_id","enabled"]
        case "/rest/v1/fv_medication_plans":
            expected=method=="POST"
              ? ["family_id","name","medication_label","schedule_type","times","weekdays"]
              : ["name","medication_label","schedule_type","times","weekdays"]
        case "/rest/v1/fv_dose_logs":
            expected=method=="POST"
              ? ["family_id","plan_id","local_day","scheduled_at","status"]
              : ["plan_id","local_day","scheduled_at","status"]
        default: throw FamivelleCloudError.invalidInput
        }
        guard Set(dict.keys)==expected else { throw FamivelleCloudError.invalidInput }
        if let family=dict["family_id"] {
            guard let id=family as? String, UUID(uuidString:id) != nil else { throw FamivelleCloudError.invalidInput }
        }
    }
    @objc func request(_ call: CAPPluginCall) {
        perform(call) {
            let base = try self.origin(call)
            let active = try self.usableSession(origin:base)
            guard call.getString("userId") == active.userId,
                  let path=call.getString("path"), self.routes.contains(path),
                  let method=call.getString("method"), ["GET","POST","PATCH","DELETE"].contains(method) else {
                throw FamivelleCloudError.invalidInput
            }
            let rawQuery = call.getString("query") ?? ""
            guard rawQuery.utf8.count <= 2048, let parsed=URLComponents(string:"https://query.invalid/?"+rawQuery),
                  parsed.fragment == nil else { throw FamivelleCloudError.invalidInput }
            let items = parsed.queryItems ?? []
            try self.validatedQuery(items,path:path,method:method,ownerId:active.userId)
            var body: Data? = nil
            if let bodyJson=call.getString("bodyJson") {
                guard (method=="POST" || method=="PATCH"), let bytes=bodyJson.data(using:.utf8), bytes.count <= 16_384,
                      (try? JSONSerialization.jsonObject(with:bytes)) is [String:Any] else {
                    throw FamivelleCloudError.invalidInput
                }
                try self.validatedBody(bytes,path:path,method:method)
                body=bytes
            }
            if (method=="POST" || method=="PATCH") && body==nil { throw FamivelleCloudError.invalidInput }
            let reply = try self.send(base,path:path,query:items,method:method,bearer:active.accessToken,body:body,
                                      representation:call.getBool("returnRepresentation") ?? false)
            // Error bodies never cross the bridge; only valid route data can.
            var responseBody=""
            if (200..<300).contains(reply.status) && !reply.data.isEmpty {
                guard let text=String(data:reply.data,encoding:.utf8) else { throw FamivelleCloudError.malformedResponse }
                responseBody=text
                if path=="/rest/v1/rpc/fv_delete_account" {
                    // On either verified deletion or already-absent response, remove the local credential.
                    let result=text.trimmingCharacters(in:.whitespacesAndNewlines)
                    guard result=="true" || result=="false" else { throw FamivelleCloudError.malformedResponse }
                    try self.clearSession()
                }
            }
            return ["status":reply.status,"body":responseBody]
        }
    }
    @objc func logout(_ call: CAPPluginCall) {
        perform(call) {
            let prior = try self.loadSession()
            var revoked = prior == nil
            if let s=prior, let configured=try? self.origin(call), configured==s.origin {
                if let response=try? self.send(configured,path:"/auth/v1/logout",query:[URLQueryItem(name:"scope",value:"local")],bearer:s.accessToken) {
                    revoked=(200..<300).contains(response.status)
                }
            }
            try self.clearSession()
            return ["signedOut":true,"serverRevoked":revoked]
        }
    }
}
