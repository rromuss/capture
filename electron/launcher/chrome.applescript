on isRecorderAddress(tabAddress, recorderAddress)
	if tabAddress is missing value then return false
	set indexAddress to recorderAddress & "index.html"
	considering case
		return tabAddress is recorderAddress or tabAddress is indexAddress or tabAddress starts with (recorderAddress & "?") or tabAddress starts with (recorderAddress & "#") or tabAddress starts with (indexAddress & "?") or tabAddress starts with (indexAddress & "#")
	end considering
end isRecorderAddress

on findRecorderTab(recorderAddress, preferredId, allowAny)
	tell application id "com.google.Chrome"
		set fallbackMatch to {}
		repeat with browserWindow in windows
			if mode of browserWindow is "normal" then
				repeat with tabIndex from 1 to (count of tabs of browserWindow)
					set candidate to tab tabIndex of browserWindow
					if my isRecorderAddress(URL of candidate, recorderAddress) then
						set candidateId to id of candidate
						set candidateMatch to {id of browserWindow, tabIndex, candidateId}
						if candidateId is preferredId then return candidateMatch
						if allowAny and fallbackMatch is {} then set fallbackMatch to candidateMatch
					end if
				end repeat
			end if
		end repeat
		return fallbackMatch
	end tell
end findRecorderTab

on bringToFront(browserWindow, tabIndex)
	tell application id "com.google.Chrome"
		set active tab index of browserWindow to tabIndex
		if minimized of browserWindow then set minimized of browserWindow to false
		set index of browserWindow to 1
		activate
	end tell
end bringToFront

on firstNormalWindow()
	tell application id "com.google.Chrome"
		repeat with browserWindow in windows
			if mode of browserWindow is "normal" then return contents of browserWindow
		end repeat
		return missing value
	end tell
end firstNormalWindow

on openNewTab(targetWindow, pageAddress)
	tell application id "com.google.Chrome"
		if targetWindow is missing value then
			set targetWindow to make new window
			set URL of active tab of targetWindow to pageAddress
			set tabIndex to active tab index of targetWindow
		else
			make new tab at end of tabs of targetWindow with properties {URL:pageAddress}
			set tabIndex to count of tabs of targetWindow
		end if
		my bringToFront(targetWindow, tabIndex)
		return id of tab tabIndex of targetWindow
	end tell
end openNewTab

on openExtensions(recorderTab)
	set extensionsAddress to "chrome://extensions/"
	tell application id "com.google.Chrome"
		if recorderTab is {} then
			set targetWindow to my firstNormalWindow()
		else
			set targetWindow to window id (item 1 of recorderTab)
		end if
		if targetWindow is not missing value then
			repeat with tabIndex from 1 to (count of tabs of targetWindow)
				set candidate to tab tabIndex of targetWindow
				if URL of candidate is extensionsAddress then
					my bringToFront(targetWindow, tabIndex)
					return id of candidate
				end if
			end repeat
		end if
		return my openNewTab(targetWindow, extensionsAddress)
	end tell
end openExtensions

on run argv
	set actionName to item 1 of argv
	set recorderAddress to item 2 of argv
	set preferredId to item 3 of argv

	set canOpen to actionName is "open" or actionName is "extensions"
	if not canOpen and application id "com.google.Chrome" is not running then return "gone"

	tell application id "com.google.Chrome"
		set recorderTab to my findRecorderTab(recorderAddress, preferredId, canOpen)
		if actionName is "extensions" then return my openExtensions(recorderTab)
		if actionName is "open" then
			if recorderTab is {} then return my openNewTab(my firstNormalWindow(), recorderAddress)
			my bringToFront(window id (item 1 of recorderTab), item 2 of recorderTab)
			return item 3 of recorderTab
		end if

		if recorderTab is {} then return "gone"
		if actionName is "present" then return "present"
		if actionName is "close" then
			set targetWindow to window id (item 1 of recorderTab)
			my bringToFront(targetWindow, item 2 of recorderTab)
			set targetTab to tab id preferredId of targetWindow
			if my isRecorderAddress(URL of targetTab, recorderAddress) then close targetTab
			return "requested"
		end if
	end tell
end run
