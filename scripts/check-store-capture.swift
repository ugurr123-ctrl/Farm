import AppKit
import Foundation

// Check a native capture for visible UI beneath the status bar. This does not
// replace human review, but catches the blank/loading frame observed on iPad.
guard CommandLine.arguments.count == 2,
      let data = try? Data(contentsOf: URL(fileURLWithPath: CommandLine.arguments[1])),
      let bitmap = NSBitmapImageRep(data: data) else { exit(2) }
var colors = Set<Int>()
for row in 3...46 {
    for col in 1...48 {
        let x = bitmap.pixelsWide * col / 50
        let y = bitmap.pixelsHigh * row / 50
        guard let color = bitmap.colorAt(x: x, y: y)?.usingColorSpace(.deviceRGB) else { continue }
        let r = min(31, max(0, Int(color.redComponent * 31)))
        let g = min(31, max(0, Int(color.greenComponent * 31)))
        let b = min(31, max(0, Int(color.blueComponent * 31)))
        colors.insert((r << 10) | (g << 5) | b)
    }
}
print("Visible image color bins: \(colors.count)")
exit(colors.count >= 5 ? 0 : 1)
