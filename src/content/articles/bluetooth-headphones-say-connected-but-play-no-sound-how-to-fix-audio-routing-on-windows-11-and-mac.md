---
title: "Bluetooth Headphones Say “Connected” but Play No Sound? How to Fix Audio Routing on Windows 11 and Mac"
description: "Your Bluetooth headphones pair successfully and show as connected, but audio still comes from your laptop speakers—or nowhere. Step-by-step fixes for Windows 11 and Mac, including output device selection, Hands-Free versus Stereo profiles, and when re-pairing actually helps."
publishDate: "2026-12-05"
category: troubleshooting
tags: ["bluetooth", "windows 11", "macos", "audio troubleshooting", "headphones"]
author: "Vikara"
featuredImage: "https://raw.githubusercontent.com/victorikaraoha23/prismbyte/main/public/images/generated/prismbyte-bluetooth-headphones-say-connected-but-play-no-sound-how-to-fix--2026-12-04T23-25-27-501Z.jpg"
featuredImageAlt: "Editorial illustration for the article: Bluetooth Headphones Say “Connected” but Play No Sound? How to Fix Audio Routing on Windows 11 and Mac."
imageSource: "AI-generated with Cloudflare Workers AI FLUX.1 Schnell; passed structured visual inspection with Cloudflare Clef; stored on the production main branch."
draft: false
sources:
  - https://www.reddit.com/r/Windows11/comments/rrusop/bluetooth_earphones_connected_but_no_sound
  - https://www.reddit.com/r/Windows10/comments/jm0ho2/bluetooth_headset_handsfree_ag_audio_no_stereo
  - https://www.reddit.com/r/mac/comments/qslg7y/bluetooth_headphones_now_only_show_up_as_audio
  - https://www.reddit.com/r/bluetooth/comments/1pvbchw/bt_audio_issue_in_win11
  - https://www.reddit.com/r/PcBuild/comments/1ucrwol/bluetooth_connected_but_no_audio_output_showing
  - https://www.indeed.com/career-advice/career-development/how-to-connect-bluetooth-headphones-to-mac
affiliateDisclosure: false
---

You pair your Bluetooth headphones, Windows or macOS says “Connected,” and you press play—only to hear music, a video, or a meeting coming from your laptop’s built-in speakers. Or you hear nothing at all.

This is a common and specific frustration: the computer knows the headphones exist, but it isn’t sending audio to them. You probably don’t need new headphones, and you almost certainly don’t need to reinstall your operating system. You usually need to tell the computer which output device to use, and which Bluetooth profile to use.

Below is a step-by-step guide for Windows 11 and Mac, followed by an honest look at which fixes tend to work, which only help temporarily, and which are worth skipping.

## Start here: check where your computer thinks audio should go

Before digging into drivers or Bluetooth services, confirm that your headphones are actually selected as the playback device.

### Windows 11

1. Open **Settings > System > Sound** (or right-click the speaker icon in the taskbar and choose **Sound settings**).
2. Under **Output**, look for your headphones.
3. Select them as the output device and test audio.

If you see two entries for the same headphones, that is usually the core of the problem. Users in a Windows 10 discussion described seeing both “Headset (Hands-Free AG Audio)” and “Headphones (Stereo)” for the same device, and said disabling the Headset entry and setting Stereo as the default device restored sound ([Reddit, r/Windows10](https://www.reddit.com/r/Windows10/comments/jm0ho2/bluetooth_headset_handsfree_ag_audio_no_stereo)).

### Mac

1. Open **System Settings > Sound > Output**.
2. Select your headphones from the list.
3. Also check the **Input** tab. On Mac, headphones sometimes appear only as an input device (microphone) and not as an output device. One Mac user reported that System Report showed Bluetooth profiles including “Advanced Audio, Hands-Free unit,” but the headphones only appeared as input, not output ([Reddit, r/mac](https://www.reddit.com/r/mac/comments/qslg7y/bluetooth_headphones_now_only_show_up_as_audio)).

If your headphones don’t appear in either list, turn Bluetooth off and on, restart the headphones, and restart your computer. Indeed’s general connection guide suggests checking device discovery, restarting devices, and verifying the connection in Bluetooth preferences when headphones are connected but not playing audio ([Indeed](https://www.indeed.com/career-advice/career-development/how-to-connect-bluetooth-headphones-to-mac)).

## Windows 11: the Hands-Free vs. Stereo profile conflict

Bluetooth headphones often present themselves to Windows in two ways:

- **Hands-Free AG Audio** — lower-quality audio, optimized for phone calls. It usually includes microphone support.
- **Stereo** — higher-quality audio for music, video, and system sounds. It usually does not include microphone support in this mode.

If Windows defaults to the Hands-Free entry, you may get no stereo sound at all, or audio may route to your laptop speakers instead.

### What to try

1. In **Sound settings > Output**, choose the entry labeled **Stereo** (often just “Headphones”) rather than the one labeled **Headset** or **Hands-Free AG Audio**.
2. Set it as the default playback device.
3. If the Stereo entry is missing or sound still won’t route, some Windows 11 users reported unchecking **“Hands Free Telephony”** in the Bluetooth device’s **Properties > Services** tab. This can force Windows to use the stereo profile ([Reddit, r/Windows11](https://www.reddit.com/r/Windows11/comments/rrusop/bluetooth_earphones_connected_but_no_sound)).

**Trade-off:** disabling Hands-Free Telephony typically disables the headset microphone. If you need the mic for calls, you’ll have to re-enable it later, which may bring the audio problem back.

### What the community disagrees about

Not everyone has the same result. In the same Windows 11 thread, some users said unchecking Hands Free Telephony fixed the issue, while others said it did not ([Reddit, r/Windows11](https://www.reddit.com/r/Windows11/comments/rrusop/bluetooth_earphones_connected_but_no_sound)). That disagreement is important: it means this is a plausible fix, not a guaranteed one.

One user in a separate Bluetooth forum said disabling the microphone under sound input solved the problem for them; another said a USB Bluetooth dongle fixed it after a Windows 11 update broke built-in Bluetooth audio ([Reddit, r/bluetooth](https://www.reddit.com/r/bluetooth/comments/1pvbchw/bt_audio_issue_in_win11)). These are individual reports, not proof that the same steps will work for everyone.

### What to skip for now

One user in a PC-building forum tried reinstalling Bluetooth drivers, updating Windows, and running system file scans, with no audio output showing for the connected device ([Reddit, r/PcBuild](https://www.reddit.com/r/PcBuild/comments/1ucrwol/bluetooth_connected_but_no_audio_output_showing)). That experience suggests driver reinstallation alone often does not resolve profile conflicts. Don’t start there unless the output device is completely missing and nothing else works.

## Mac: output versus input confusion

Macs handle Bluetooth audio profiles differently than Windows, but the symptom can look similar: the headphones are connected, yet they don’t appear as an output option.

If your headphones show up only under **System Settings > Sound > Input**, macOS may be treating them as a hands-free headset rather than stereo headphones. This can happen after a macOS update, after connecting the headphones to a phone, or if the Bluetooth module glitched.

### What to try

1. Go to **System Settings > Sound > Output** and select your headphones.
2. If they’re not listed, turn Bluetooth off and on again, then reconnect the headphones.
3. Restart your Mac and the headphones, then check Output again.
4. If they still only appear as Input, the headphones may be stuck in a Hands-Free profile. Disconnect them from any paired phone, turn the headphones off and on, and pair them to the Mac again.

Indeed’s general Mac connection advice covers the basics: verify discovery, restart both devices, and confirm the connection in Bluetooth preferences ([Indeed](https://www.indeed.com/career-advice/career-development/how-to-connect-bluetooth-headphones-to-mac)).

## Will unpairing and re-pairing fix it?

Sometimes, but not reliably.

Community reports indicate that unpairing and re-pairing can bring stereo sound back temporarily, only for the problem to return after the headphones are reconnected to a phone and then back to the computer. Treat re-pairing as a reset step, not a permanent solution. If you do it, follow up by checking the output device selection again immediately afterward.

## A practical checklist

Try these in order:

1. **Windows:** Open Sound settings and select the **Stereo** headphone entry as the default output device, not the Hands-Free/Headset entry.
2. **Mac:** Open System Settings > Sound > Output and select your headphones; also confirm they aren’t only listed under Input.
3. **Both:** Restart the headphones and the computer if the device doesn’t appear.
4. **Windows only:** If Stereo is missing or sound still won’t route, try unchecking **Hands Free Telephony** in the Bluetooth device’s Properties > Services tab, understanding this turns off the microphone.
5. **If nothing works:** Unpair and re-pair the headphones, then repeat step 1 or 2. Know that the fix may not last if you switch between devices.
6. **Skip for now:** Driver reinstalls, Windows updates, and system file scans unless the output device is entirely absent. These steps often fail to fix profile conflicts.

## When a simpler alternative makes sense

If you need audio right now and the troubleshooting above isn’t working, plug the headphones in with a cable if they support wired mode, or use your laptop’s built-in speakers temporarily. There is no benefit to spending hours on driver reinstalls when a quick output-device change or a wired connection solves the immediate problem.

If the issue only happens after your computer wakes from sleep, toggling Bluetooth off and on may be all you need. You don’t have to fix the underlying profile conflict if a 10-second toggle gets you through the day.

## Where this advice comes from

This article is based on community discussions and general troubleshooting guidance, not on hands-on product testing by Prismbyte:

- [Reddit, r/Windows11 — Bluetooth earphones connected but no sound](https://www.reddit.com/r/Windows11/comments/rrusop/bluetooth_earphones_connected_but_no_sound): reports on unchecking Hands Free Telephony, with mixed results.
- [Reddit, r/Windows10 — Bluetooth headset Hands-Free AG audio no stereo sound](https://www.reddit.com/r/Windows10/comments/jm0ho2/bluetooth_headset_handsfree_ag_audio_no_stereo): describes the dual Headset vs. Stereo entries and selecting the correct default device.
- [Reddit, r/mac — Bluetooth headphones now only show up as audio input device](https://www.reddit.com/r/mac/comments/qslg7y/bluetooth_headphones_now_only_show_up_as_audio): Mac example of headphones appearing as input but not output.
- [Reddit, r/bluetooth — BT audio issue in Win11](https://www.reddit.com/r/bluetooth/comments/1pvbchw/bt_audio_issue_in_win11): individual reports on microphone disabling and a USB Bluetooth dongle workaround.
- [Reddit, r/PcBuild — Bluetooth connected but no audio output showing](https://www.reddit.com/r/PcBuild/comments/1ucrwol/bluetooth_connected_but_no_audio_output_showing): driver reinstallation and updates failing to restore audio output.
- [Indeed — How to connect Bluetooth headphones to a Mac in 5 steps](https://www.indeed.com/career-advice/career-development/how-to-connect-bluetooth-headphones-to-mac): general Mac connection and troubleshooting context.

These are user experiences and third-party guidance, not official manufacturer specifications. Your results may vary depending on your headphones, computer model, and operating system version.