---
title: "Pi-hole or AdGuard Home in Docker: DNS Works but Ads Still Show — A Systematic Isolation Checklist"
description: "Your container runs, the dashboard shows queries, yet ads appear on every device. Follow an evidence-ordered checklist to prove which resolver each client actually uses, eliminate port-53 conflicts, fix DHCP advertisement, catch DoH/DoT bypass, and verify blocklist state — each step with the exact command and the log line that confirms or rules it out."
publishDate: "2026-12-08"
category: troubleshooting
tags: ["pi-hole", "adguard-home", "docker", "dns", "ad-blocking", "homelab", "networking"]
author: "Vikara"
featuredImage: "https://raw.githubusercontent.com/victorikaraoha23/prismbyte/main/public/images/generated/prismbyte-pi-hole-or-adguard-home-in-docker-dns-works-but-ads-still-show-a-2026-12-08T08-05-27-563Z.jpg"
featuredImageAlt: "Editorial illustration for the article: Pi-hole or AdGuard Home in Docker: DNS Works but Ads Still Show — A Systematic Isolation Checklist."
imageSource: "AI-generated with Cloudflare Workers AI FLUX.1 Schnell; passed structured visual inspection with Cloudflare Clef; stored on the production main branch."
draft: false
sources:
  - "https://discourse.pi-hole.net/t/pi-hole-not-blocking-ads/65015"
  - "https://github.com/pi-hole/docker-pi-hole/issues/606"
  - "https://blog.burstbytes.com.au/pi-hole-not-blocking-ads"
affiliateDisclosure: false
---

You deployed Pi-hole or AdGuard Home in a Docker container. The web UI loads, the query counter ticks upward, and the logs show domains being resolved. Yet your phone still shows YouTube ads, your smart TV serves banner trackers, and your browser loads sponsored results. The container *answers* DNS — it just isn't *filtering* anything.

This is not a “broken container” problem. It is a **traffic-routing** problem: one or more clients are bypassing the container entirely. The dashboard counts only the queries that *reach* it; silent bypasses leave no trace there. Below is a checklist ordered by the evidence each step produces, so you stop guessing and start isolating.

---

## 1. Prove which resolver a client actually uses

**Command (from any client):**
```bash
dig @<Pi-hole-IP> example.com
```
- If the answer returns **and** the query appears in Pi-hole’s Query Log → that client *is* using the container.
- If the answer returns **but** the Query Log stays empty → the client used a different resolver (router, ISP, DoH, etc.).
- If the query times out → the container isn’t reachable on port 53 (firewall, wrong IP, host-port conflict).

**Why this matters:** The dashboard only shows what *arrives*. A clean `dig` against the container IP is the single fastest truth test.

> The Pi-hole Userspace forum notes that “your router is advertising its own IPv6 address as DNS server, allowing your clients to bypass Pi-hole” — a classic silent bypass that leaves the dashboard looking healthy [1].

---

## 2. Check for port-53 conflicts on the Docker host

**Command (on the host):**
```bash
sudo lsof -i :53
```
Typical offenders:
- `systemd-resolved` (Ubuntu/Debian, many NAS OSes)
- `dnsmasq` (libvirt, some router firmwares running in containers)
- Another DNS container (Unbound, AdGuard, Pi-hole duplicate)

**If `systemd-resolved` appears:**
```bash
sudo systemctl disable --now systemd-resolved
sudo rm /etc/resolv.conf
echo "nameserver <Pi-hole-IP>" | sudo tee /etc/resolv.conf
```
Reboot or restart Docker networking afterwards.

**Bridge vs. host networking disagreement:** Some community posts suggest switching to `network_mode: host`; others report bridge works fine *if* DHCP is corrected. The disagreement centres on whether network mode is the root cause or merely a symptom of DHCP conflict [1, 2]. **Test bridge first** — it keeps the container isolated — and only move to host mode if port-53 contention persists after step 2.

---

## 3. Verify DHCP advertises *only* the Pi-hole IP

Log into your router’s DHCP settings:
- **Primary DNS** = Pi-hole container IP (static lease or reserved IP).
- **Secondary DNS** = **blank / removed**. Any fallback (8.8.8.8, 1.1.1.1, router’s own IP) lets clients bypass filtering.
- **IPv6 DNS** = **disabled or set to Pi-hole’s IPv6 ULA/GUA**. Many consumer routers advertise their own link-local IPv6 address as a recursive resolver, creating the IPv6 bypass the forum highlights [1].

If your router cannot set IPv6 DNS independently, consider disabling IPv6 on the LAN side or running Pi-hole with a ULA prefix and advertising that via Router Advertisements (radvd) — but that’s a separate project.

> The BurstBytes summary reinforces: “Pi-hole usually stops blocking ads when your device is not using Pi-hole as DNS, your router is handing out another DNS server” [3].

---

## 4. Catch DoH / DoT bypass at the client and network level

| Platform | Check | Action |
|----------|-------|--------|
| Chrome/Edge | `chrome://flags#dns-over-https` | Disable or set to “Off” |
| Firefox | `about:preferences#general` → Network Settings → Settings | Disable “Enable DNS over HTTPS” |
| Android 9+ | Settings → Network & Internet → Private DNS | Set to “Off” or “Automatic” (not a custom hostname) |
| iOS/macOS | No global toggle; per-profile via MDM or `networksetup` | Use a profile to enforce plain DNS |

**Network-level backstop (optional but effective):** Block known public DoH endpoints (cloudflare-dns.com, dns.google, dns.nextdns.io, etc.) at your firewall / router egress. This forces fallback to plain DNS, which your DHCP now points to Pi-hole.

---

## 5. Confirm blocklists actually loaded inside the container

**Pi-hole:**
```bash
docker exec pihole pihole -g          # gravity update
docker exec pihole pihole -g -l       # list counted domains
```
The second command should print a non-zero domain count per list. Zero means the list failed to download or parse.

**AdGuard Home:**
- UI → Filters → DNS blocklists → “Update all”
- Check “Filtering status” shows “Enabled” and upstream servers are set (e.g., `94.140.14.14`, `1.1.1.1` over TLS if you want encrypted upstream).

A container restart without a successful gravity/update run leaves an empty blocklist — queries resolve, nothing matches, ads pass through.

---

## 6. Verify the container’s own IP and network visibility

```bash
ip addr show docker0          # bridge network gateway
docker network inspect bridge # confirm container IP
```
If the container IP changed after a reboot/recreate, DHCP leases may still hand out the old IP. Renew leases (reconnect Wi-Fi, `dhclient -r && dhclient`, or reboot clients).

---

## 7. End-to-end sanity check

From a client that *should* be filtered:
```bash
dig @<Pi-hole-IP> doubleclick.net
```
- **Status: NXDOMAIN / 0.0.0.0 / ::** → blocking works.
- **Status: NOERROR with an A/AAAA record** → either the domain isn’t on your lists (add it via regex or custom list) or the client *still* isn’t using Pi-hole (return to step 1).

Check the Query Log *immediately after* — the entry must appear there. If it doesn’t, the client used another resolver.

---

## What to do when everything checks out and ads persist

1. **Clear client DNS caches** (`ipconfig /flushdns`, `sudo dscacheutil -flushcache`, toggle airplane mode on phones).
2. **Test a known-blocked domain** (`pi.hole` itself, or a list entry you added manually).
3. **Inspect the upstream**: Pi-hole → Unbound → root, or Pi-hole → Cloudflare/Quad9. If upstream returns an IP, Pi-hole can only block via exact-domain match; CNAME inspection (`pihole -g --cname`) helps but isn’t perfect.
4. **Accept limits**: Some ads serve from the same domain as content (YouTube, Twitch, native app APIs). DNS blocking cannot remove those — you need uBlock Origin, SponsorBlock, or app-level mods.

---

## Quick reference card (copy into your notes)

| Step | Command / Action | Pass Criteria |
|------|------------------|---------------|
| 1. Resolver proof | `dig @<Pi-hole-IP> example.com` | Answer + Query Log entry |
| 2. Port 53 free | `sudo lsof -i :53` | Only container process (or none if host mode) |
| 3. DHCP only Pi-hole | Router UI | Single DNS = Pi-hole IP; IPv6 DNS disabled or Pi-hole |
| 4. DoH/DoT off | Browser/Android settings | Plain DNS enforced |
| 5. Lists loaded | `docker exec pihole pihole -g -l` | Non-zero domain counts |
| 6. Container IP stable | `docker network inspect bridge` | Matches DHCP lease |
| 7. Block test | `dig @<Pi-hole-IP> doubleclick.net` | NXDOMAIN / 0.0.0.0 |

---

## Final perspective

The container is almost certainly fine. The “ads still show” symptom is a **network plumbing** issue: a second resolver advertised by DHCP, a host service hogging port 53, an IPv6 RA you didn’t notice, or a browser silently upgrading to DoH. Run the checklist in order — each step produces a log line or command output that *rules something out*. When you reach the step that doesn’t pass, you’ve found the bypass. Fix that one thing, re-test, and the dashboard will finally match reality.

---

**Sources**
[1] Pi-hole Userspace forum – “Pi-hole not blocking ads” – https://discourse.pi-hole.net/t/pi-hole-not-blocking-ads/65015
[2] pi-hole/docker-pi-hole GitHub issue #606 – “Pi-hole DNS active but not blocking ads” – https://github.com/pi-hole/docker-pi-hole/issues/606
[3] BurstBytes blog – “Pi-hole Not Blocking Ads: How to Fix It” – https://blog.burstbytes.com.au/pi-hole-not-blocking-ads