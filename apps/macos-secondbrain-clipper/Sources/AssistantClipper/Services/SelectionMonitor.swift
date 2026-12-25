import AppKit
import ApplicationServices
import ClipCore
import Foundation

final class SelectionMonitor {
    var onSelection: ((String, NSPoint) -> Void)?
    var onSelectionChanged: ((String) -> Void)?
    var onSelectionCleared: (() -> Void)?
    var shouldIgnoreMouseUp: ((NSPoint) -> Bool)?
    /// Watching means reading the front app's interface several times a second, so only the popup turns it on.
    /// Clipping from the menu or a shortcut reads the selection itself.
    var isEnabled = false {
        didSet {
            guard isEnabled != oldValue else { return }
            if isEnabled { start() } else { stop() }
        }
    }

    private var globalMonitor: Any?
    private var localMonitor: Any?
    private var pollTimer: Timer?
    /// Text the monitor currently sees selected; empty when nothing is.
    private(set) var lastText: String = ""
    private var debounce: DispatchWorkItem?
    private let readSelection: () -> String?

    init(readSelection: @escaping () -> String? = SelectionReader.selectedText) {
        self.readSelection = readSelection
    }

    deinit { stop() }

    private func start() {
        let mask: NSEvent.EventTypeMask = [.leftMouseUp, .leftMouseDragged, .keyUp, .flagsChanged]

        globalMonitor = NSEvent.addGlobalMonitorForEvents(matching: mask) { [weak self] event in
            self?.handleEvent(event)
        }
        localMonitor = NSEvent.addLocalMonitorForEvents(matching: mask) { [weak self] event in
            self?.handleEvent(event)
            return event
        }

        pollTimer = Timer.scheduledTimer(withTimeInterval: 0.2, repeats: true) { [weak self] _ in
            self?.checkSelection()
        }
    }

    private func stop() {
        if let globalMonitor { NSEvent.removeMonitor(globalMonitor) }
        if let localMonitor { NSEvent.removeMonitor(localMonitor) }
        globalMonitor = nil
        localMonitor = nil
        pollTimer?.invalidate()
        pollTimer = nil
        debounce?.cancel()
        lastText = ""
    }

    private func handleEvent(_ event: NSEvent) {
        if event.type == .leftMouseUp {
            let point = NSEvent.mouseLocation
            if shouldIgnoreMouseUp?(point) == true { return }
        }
        scheduleCheck()
    }

    private func scheduleCheck() {
        debounce?.cancel()
        let work = DispatchWorkItem { [weak self] in self?.checkSelection() }
        debounce = work
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.08, execute: work)
    }

    private func checkSelection() {
        guard let text = readSelection()?.trimmingCharacters(in: .whitespacesAndNewlines),
              text.count >= 2 else {
            if !lastText.isEmpty {
                lastText = ""
                onSelectionCleared?()
            }
            return
        }

        guard text != lastText else { return }
        lastText = text
        onSelectionChanged?(text)
        onSelection?(text, NSEvent.mouseLocation)
    }
}
