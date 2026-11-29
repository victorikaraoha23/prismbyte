---
title: "WiFi Connected but No Internet: Find the Break Before You Reset Everything"
description: "Your device says it's connected to WiFi, but nothing loads. A layered troubleshooting guide to isolate whether the fault is your device, router, or ISP—without guessing."
publishDate: 2026-11-29
category: troubleshooting
tags: ["wifi", "no internet", "troubleshooting", "router", "network"]
author: "Prismbyte Editorial Team"
featuredImage: "https://raw.githubusercontent.com/victorikaraoha23/prismbyte/main/public/images/generated/prismbyte-wifi-connected-but-no-internet-find-the-break-before-you-reset-e-2026-11-28T23-03-56-563Z.png"
featuredImageAlt: "Editorial image illustrating the article topic: WiFi Connected but No Internet: Find the Break Before You Reset Everything."
imageSource: "AI-generated with Cloudflare Workers AI — FLUX.1 Schnell; stored on the production main branch"
draft: false
sources:
  - https://www.avast.com/c-how-to-resolve-connected-but-no-internet-access-in-your-wifi
  - https://www.tp-link.com/us/blog/2608/wi-fi-connected-but-still-no-internet-complete-fix-guide
  - https://www.reddit.com/r/techsupport/comments/1ie47kq/wifi_connection_keeps_saying_connected_no_internet
  - https://www.reddit.com/r/computerhelp/comments/1ju17b4/wifi_connected_but_no_internet
  - https://easytechsolver.com/why-am-i-connected-to-wifi-but-it-says-no-internet
affiliateDisclosure: false
---

## What “connected, no internet” actually means

Your phone or laptop shows full WiFi bars. It says “connected, secured” or “connected without internet.” But Chrome, Spotify, and your game won’t load.

That message is doing exactly what it sounds like: your device has a working wireless link to your router, but the router isn’t handing it a path to the wider internet. As TP-Link explains, your WiFi connection links your device to your router, and your router connects to the internet. If that second link is broken, your device can still “see” the router while getting nowhere beyond it.

This distinction matters because it changes where you look first.

## Start here: one device, or every device?

Before you unplug anything, check whether other phones, laptops, or smart TVs on the same WiFi can load a page.

- **If no device has internet:** The problem is almost certainly outside your individual device—your router, modem, or ISP. Skip the device-specific steps below and go straight to the router and power-cycle section.
- **If only one device is affected:** The router and ISP are probably fine. Focus on that device’s WiFi settings and network stack.

This is the single most useful sorting step, and it saves you from resetting a perfectly good router because your laptop has a stale IP address.

## Before you troubleshoot: check for an ISP outage

If your phone has mobile data, use it to look up your ISP’s status page or search for outage reports in your area. If there’s a known outage, there’s nothing to fix on your end—waiting is the correct move.

This feels obvious, but it’s easy to skip when you’re frustrated. A five-minute check can save an hour of resetting network settings that were never the problem.

## Step 1: Power cycle the modem and router, in order

If all devices are offline, restart your network gear. Many users and guides describe this as the first thing to try because it clears temporary glitches and forces the modem and router to renegotiate with your ISP. Avast notes that a power cycle can re-establish a clean connection between your router, modem, and ISP. One Reddit user in r/computerhelp described their first step as resetting the modem, then the router.

Here is the order that tends to work best:

1. Unplug both the modem and the router from power.
2. Wait about 30 seconds.
3. Plug the modem in first. Wait for its lights to stabilize—especially the light that indicates internet or WAN connection.
4. Plug the router in. Wait for it to fully boot up.
5. Reconnect your device and test.

Some guides don’t insist on a strict order, and some users reset both at once without waiting. If you’ve already tried restarting without the modem-first sequence, it’s worth doing it once properly before moving on.

## Step 2: Look at the router admin page

If the power cycle doesn’t help, log into your router’s admin page. Common addresses are 192.168.1.1 or 192.168.0.1, though yours may differ. You’ll usually need the admin password printed on the router or set by whoever installed it.

Check for:

- **WAN or internet status:** Does the router show it has a public IP address from your ISP? If the WAN status shows “disconnected,” “0.0.0.0,” or no IP, the router isn’t talking to the ISP.
- **Connection lights:** Is the internet/WAN light on the router off, red, or flashing? That usually points to the line coming into your home, not your WiFi.
- **Connected devices:** Can you see your device in the router’s device list? If yes, the local WiFi link is working.

If the router has no WAN IP and the lights indicate no internet, the issue is likely the modem, the cable from the wall, or the ISP—not your laptop or phone.

## Step 3: If only one device is affected, refresh that device’s connection

When the problem is isolated to one device, start with the lightest fixes before touching network settings.

- **Forget and rejoin the network:** On Windows, macOS, Android, or iOS, remove the saved WiFi network and reconnect, entering the password again. This clears stale saved credentials. Reddit users in r/techsupport have suggested removing the home network from “Manage known networks” and trying again. Easy Tech Solver notes that forgetting and reconnecting is a common Android-specific step.
- **Toggle airplane mode:** On phones, turn airplane mode on for a few seconds, then off. This forces the device to re-establish the wireless connection.
- **Restart the device:** A full reboot can clear a hung network interface.

If those don’t work, you can go deeper.

## Step 4: Device-level network resets (use after simpler steps)

If only one device is offline and forgetting the network didn’t help, you can reset that device’s network stack. Do this after confirming the router and ISP are fine, because these changes affect only the device you’re working on.

- **Flush DNS:** Clears the device’s cached domain-name lookups. Helpful if the device can reach the internet but can’t resolve website names.
- **Renew IP address:** Releases and requests a new local IP from the router.
- **Reset TCP/IP stack:** A deeper Windows or macOS network reset. This can fix corrupted network configurations but is more disruptive than flushing DNS.

There is disagreement about when to use these. Some community threads suggest resetting network drivers or TCP/IP early, while vendor guides generally place those steps after restarts, cable checks, and simpler reconnections. There is also disagreement over whether to switch DNS to a public resolver like 8.8.8.8 or leave it on automatic/router-assigned. If you change DNS and it helps, your router-assigned DNS may have been the issue; if it doesn’t help, switch back to automatic to avoid introducing a new variable.

## How to tell which layer failed

| Symptom | Likely culprit |
|---------|----------------|
| All devices offline; router WAN light off or no public IP | Modem, incoming line, or ISP |
| All devices offline; router has WAN IP but no traffic | Router firmware or configuration |
| Only one device offline; other devices work | That device’s WiFi settings, DNS, or network stack |
| Problem started after a Windows/macOS update | Device network driver or stack |
| Problem started after joining a new network (hotel, office) | That network’s captive portal or restrictions |

## Factory reset: only if you can rebuild the setup

Some Reddit users suggest factory resetting the router as a fix. Independent guides caution that this erases custom settings—your WiFi name and password, port forwarding rules, and any ISP login credentials—so you’ll need to reconfigure everything from scratch. If you don’t have your ISP details or the patience to set up the router again, hold off. A factory reset is safe in the sense that it won’t damage hardware, but it is not a quick undo button.

## What to tell your ISP or router support

If you’ve worked through the steps and still have no internet, you’ll get faster help if you can say:

- Whether the problem affects one device or all devices.
- What the router’s WAN/internet light is doing.
- Whether the router admin page shows a public IP address.
- What you’ve already tried (power cycle, forget/rejoin, DNS flush).

Support agents often start by asking you to restart the router. Telling them you’ve already done it—and what you observed—can move the conversation past the script.

## When to stop and wait

If your ISP has a reported outage, or if the router shows no WAN signal and all devices are affected, there is usually nothing more you can do inside your home. Continuously resetting settings won’t restore a line that’s down at the exchange. In those cases, the best move is to contact your ISP and report the outage.

## Quick checklist

1. Check another device on the same WiFi.
2. Check for an ISP outage on your phone.
3. Power cycle: modem first, wait, then router.
4. Check router admin page for WAN status and IP.
5. If one device only: forget/rejoin WiFi, toggle airplane mode, restart.
6. If still broken on one device: flush DNS, renew IP, or reset TCP/IP.
7. Factory reset the router only if you can reconfigure it.
8. Call your ISP with your observations if nothing works.

---

### Sources

- Avast: How to Fix the “Wi-Fi Connected But No Internet” Issue — https://www.avast.com/c-how-to-resolve-connected-but-no-internet-access-in-your-wifi
- TP-Link: Wi-Fi Connected, But Still No Internet? Complete Fix Guide — https://www.tp-link.com/us/blog/2608/wi-fi-connected-but-still-no-internet-complete-fix-guide
- Reddit r/techsupport: Wifi Connection keeps saying “connected, no internet” — https://www.reddit.com/r/techsupport/comments/1ie47kq/wifi_connection_keeps_saying_connected_no_internet
- Reddit r/computerhelp: Wifi connected but no internet? — https://www.reddit.com/r/computerhelp/comments/1ju17b4/wifi_connected_but_no_internet
- Easy Tech Solver: Why Am I Connected To Wifi But It Says No Internet? — https://easytechsolver.com/why-am-i-connected-to-wifi-but-it-says-no-internet