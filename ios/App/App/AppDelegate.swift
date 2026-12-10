import UIKit
import Capacitor
import HealthKit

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
