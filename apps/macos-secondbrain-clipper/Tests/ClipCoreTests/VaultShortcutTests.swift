import ClipCore
import XCTest

final class VaultShortcutTests: XCTestCase {
    func testDefaultShortcutsForFirstNineVaults() {
        XCTAssertEqual(
            (0..<9).map { VaultShortcut.defaultForIndex($0)?.displayLabel },
            (1...9).map { "⌃⌥\($0)" }
        )
        XCTAssertNil(VaultShortcut.defaultForIndex(9))
    }

    /// Regression: vaults 3–6 used ⌘⇧3 to ⌘⇧6, which macOS uses for screenshots.
    func testDefaultsAvoidTheScreenshotShortcuts() {
        let commandShift: UInt32 = 256 | 512
        let screenshots = [20, 21, 23, 22].map { VaultShortcut(keyCode: $0, carbonModifiers: commandShift) }
        for index in 0..<9 {
            XCTAssertFalse(screenshots.contains(VaultShortcut.defaultForIndex(index)!))
        }
    }

    func testLabelShowsTheModifiersThatWereSaved() {
        XCTAssertEqual(VaultShortcut(keyCode: 18, carbonModifiers: 256 | 512).displayLabel, "⇧⌘1")
        XCTAssertEqual(VaultShortcut(keyCode: 0, carbonModifiers: 256).displayLabel, "Custom")
    }
}
