import AppKit
import ClipCore
import XCTest

/// The ⌘C fallback must only return text the front app actually copied.
final class CopiedSelectionTests: XCTestCase {
    private var pasteboard: NSPasteboard!

    override func setUp() {
        // Private pasteboard, so tests never touch the real clipboard.
        pasteboard = NSPasteboard(name: .init("clipper-tests-\(UUID().uuidString)"))
        pasteboard.clearContents()
        pasteboard.setString("old clipboard secret", forType: .string)
    }

    override func tearDown() {
        pasteboard.releaseGlobally()
    }

    func testRegressionOldClipboardIsNotTreatedAsSelection() {
        let text = SelectionReader.copiedText(from: pasteboard, timeout: 0.05) { true }

        XCTAssertNil(text)
        XCTAssertEqual(pasteboard.string(forType: .string), "old clipboard secret")
    }

    func testReturnsCopiedTextAndRestoresClipboard() {
        let text = SelectionReader.copiedText(from: pasteboard, timeout: 0.05) {
            self.pasteboard.clearContents()
            self.pasteboard.setString("  selected words ", forType: .string)
            return true
        }

        XCTAssertEqual(text, "selected words")
        XCTAssertEqual(pasteboard.string(forType: .string), "old clipboard secret")
    }

    func testCopyingTheSameTextAsTheClipboardStillCounts() {
        let text = SelectionReader.copiedText(from: pasteboard, timeout: 0.05) {
            self.pasteboard.clearContents()
            self.pasteboard.setString("old clipboard secret", forType: .string)
            return true
        }

        XCTAssertEqual(text, "old clipboard secret")
    }
}
