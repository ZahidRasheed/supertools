@testable import AssistantClipper
import XCTest

final class SelectionMonitorTests: XCTestCase {
    private func wait(_ seconds: TimeInterval) {
        RunLoop.main.run(until: Date().addingTimeInterval(seconds))
    }

    /// Regression: the front app was scanned five times a second even with the popup turned off.
    func testReadsTheScreenOnlyWhileEnabled() {
        var reads = 0
        let monitor = SelectionMonitor(readSelection: { reads += 1; return nil })
        wait(0.5)
        XCTAssertEqual(reads, 0)

        monitor.isEnabled = true
        wait(0.5)
        XCTAssertGreaterThan(reads, 0)

        monitor.isEnabled = false
        let readsWhenTurnedOff = reads
        wait(0.5)
        XCTAssertEqual(reads, readsWhenTurnedOff)
    }

    /// A remembered text would let a later clip save a selection that is long gone.
    func testTurningOffForgetsTheSelection() {
        let monitor = SelectionMonitor(readSelection: { "some selected text" })
        monitor.isEnabled = true
        wait(0.5)
        XCTAssertEqual(monitor.lastText, "some selected text")

        monitor.isEnabled = false
        XCTAssertEqual(monitor.lastText, "")
    }

    /// Settings are re-applied on every save, which must not pop up the same selection again.
    func testEnablingTwiceReportsASelectionOnce() {
        let monitor = SelectionMonitor(readSelection: { "some selected text" })
        var reported = 0
        monitor.onSelection = { _, _ in reported += 1 }
        monitor.isEnabled = true
        wait(0.5)
        monitor.isEnabled = true
        wait(0.5)
        XCTAssertEqual(reported, 1)
        monitor.isEnabled = false
    }
}
