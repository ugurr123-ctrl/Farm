import UIKit
import WebKit
import Capacitor
import HealthKit
import UserNotifications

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
        // Keep page gestures fixed-scale without changing iOS accessibility settings.
        webView?.scrollView.pinchGestureRecognizer?.isEnabled = false
        webView?.scrollView.bouncesZoom = false
        bridge?.registerPluginInstance(FamivelleHealthPlugin())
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
