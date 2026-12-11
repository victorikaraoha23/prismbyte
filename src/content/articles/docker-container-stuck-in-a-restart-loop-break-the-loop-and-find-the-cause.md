---
title: "Docker Container Stuck in a Restart Loop? Break the Loop and Find the Cause"
description: "A practical workflow to stop a crash-looping container, read its exit code and logs, check OOM and health status, and get a shell for manual debugging."
publishDate: "2026-12-11"
category: troubleshooting
tags:
  - docker
  - troubleshooting
  - containers
  - crash-loop
  - devops
author: "Vikara"
featuredImage: "https://raw.githubusercontent.com/victorikaraoha23/prismbyte/main/public/images/generated/prismbyte-docker-container-stuck-in-a-restart-loop-break-the-loop-and-find-2026-12-10T23-49-39-623Z.jpg"
featuredImageAlt: "Editorial illustration for the article: Docker Container Stuck in a Restart Loop? Break the Loop and Find the Cause."
imageSource: "AI-generated with Cloudflare Workers AI FLUX.1 Schnell; passed structured visual inspection with Cloudflare Clef; stored on the production main branch."
draft: false
sources:
  - https://www.itops.sh/en/guides/docker-container-keeps-restarting
  - https://servercare360.com/knowledge-base/docker/docker-container-keeps-restarting
  - https://hushlogs.com/blog/docker-container-keeps-restarting
  - https://www.rakibulinux.com/blogs/docker-container-keeps-restarting-fix
  - https://devtoolbox.dedyn.io/blog/docker-restart-loop-fix-decision-tree-guide
affiliateDisclosure: false
---

# Docker Container Stuck in a Restart Loop? Break the Loop and Find the Cause

You run the container, it appears for a few seconds, then it is gone again. `docker ps` shows nothing running, `docker ps -a` shows `Restarting`, and by the time you try to attach, the process has already exited. The service is down, but you cannot see a stable error to work from.

That frustration is the loop itself. As OpsMate puts it in paraphrase, a restart policy brings the process back but does not fix the cause — the main process keeps stopping after each start. [OpsMate](https://www.itops.sh/en/guides/docker-container-keeps-restarting)

ServerCare360 makes a similar point about the trigger: with a policy such as `restart: always` or `unless-stopped`, an internal crash causes Docker to reboot the container again. [ServerCare360](https://servercare360.com/knowledge-base/docker/docker-container-keeps-restarting)

The policy is not the root cause. It is buying you repeated chances to capture evidence, if you know where to look before the next exit.

## 1. Confirm the loop and capture the exit code first

Do not start by changing configuration. Capture three facts first: that it is restarting, how many times, and how it exited.

Run:

`docker ps -a`

Look for a `Restarting` status and, in many listings, an exit code in parentheses. DevToolbox describes a fast-exit pattern — a container that exits in less than ten seconds, then restarts — and suggests checking `docker ps -a --no-trunc` and the logs for the first non-zero exit. [DevToolbox Blog](https://devtoolbox.dedyn.io/blog/docker-restart-loop-fix-decision-tree-guide)

Then pull the structured state:

`docker inspect -f '{{.State.ExitCode}} {{.RestartCount}}' <container>`

Hush Logs recommends that exact pair of fields to get the exit code and restart count quickly. [Hush Logs](https://hushlogs.com/blog/docker-container-keeps-restarting)

For a fuller picture, inspect the whole state object:

`docker inspect <container>`

Prismbyte's synthesis across the guides is to check these fields together: `ExitCode`, `RestartCount`, `OOMKilled`, and `Error`. `RestartCount` tells you whether this is a one-off or a sustained loop. `OOMKilled` and `Error` help you separate a memory kill or a Docker-level error from a plain application exit. OpsMate's guide covers confirming a loop using `docker ps`, `docker inspect`, and `docker events`, so if the timeline is unclear, `docker events` for that container can show the repeated start, die, and restart sequence. [OpsMate](https://www.itops.sh/en/guides/docker-container-keeps-restarting)

## 2. Read the logs — they survive the restart

A common worry is that logs vanish when the container dies. Rakibul Linux notes that logs survive restarts, and that `docker logs --tail 100 <name>` shows the crash from the last run even mid-loop. [Rakibul Linux](https://www.rakibulinux.com/blogs/docker-container-keeps-restarting-fix)

Hush Logs suggests a shorter window to see the last output before it died:

`docker logs --tail 50 <container>`

If you need timing — for example, to see whether it dies instantly or after a health check interval — add timestamps:

`docker logs --tail 100 --timestamps <container>`

Read the *last* lines first, then work backwards. You are looking for the first real error, not the shutdown noise that follows it. A missing file, a refused connection to a dependency, a permission error, or a configuration parse failure will usually appear just before exit.

Rakibul Linux also explains Docker's exponential back-off restart delay, starting at 100ms and doubling. [Rakibul Linux](https://www.rakibulinux.com/blogs/docker-container-keeps-restarting-fix) In practice, that means the loop may appear to slow down over time. Do not mistake a longer pause for recovery — check whether `RestartCount` is still climbing.

## 3. Stop the loop so you can inspect in peace

Once you have the exit code and last logs, break the loop. The guides do not all recommend the same first move, and the difference matters.

Some guides recommend `docker stop` first to halt the loop immediately. Others recommend disabling the restart policy first so the container stays stopped for inspection. Prismbyte's synthesis is that both can work, but they leave the container in different states:

- `docker stop <container>` halts it now, but if the restart policy is `always`, Docker may bring it back on a later start or daemon restart.
- `docker update --restart=no <container>` changes the policy so Docker will not restart it after the next exit. Hush Logs covers stopping the loop with `docker update --restart=no` and then using `docker start -a` to watch output live when you are ready to try again. [Hush Logs](https://hushlogs.com/blog/docker-container-keeps-restarting)

If you need time to think, prefer the second approach:

`docker update --restart=no <container>`

Then, when you want to reproduce under your eyes:

`docker start -a <container>`

That attaches you to stdout and stderr until it exits again, without the policy immediately relaunching it behind your back.

In Docker Compose, the equivalent is to set the service to not restart for this debugging session:

`restart: "no"`

Then recreate with `docker compose up -d` for that service, inspect, and restore your normal policy once the cause is fixed. Changing the policy alone is not a fix — it only stops the noise so you can diagnose.

## 4. Match the exit code to a likely cause

The exit code is the fastest triage clue. Hush Logs maps several codes that come up repeatedly: 1 for a config or startup error, 137 for a memory kill, 127 for command not found, and 0 for a process that finished. [Hush Logs](https://hushlogs.com/blog/docker-container-keeps-restarting) DevToolbox also covers exit code 137 in its decision tree. [DevToolbox Blog](https://devtoolbox.dedyn.io/blog/docker-restart-loop-fix-decision-tree-guide)

Prismbyte's synthesis across the guides, including the wider list in the research, is:

- **0 — Process finished:** The main process exited successfully. If nothing is supposed to stay running, a restart policy is the wrong fit for a one-off job. If it *should* stay up, the entrypoint or command is finishing instead of running a server or worker loop.
- **1 — Application or startup error:** Bad configuration, wrong environment variable, missing dependency at runtime, or an unhandled exception on startup. The logs should name this directly.
- **127 — Command not found:** The binary named in `CMD` or `ENTRYPOINT` does not exist in the image, is not on `PATH`, or the wrong shell/binary was specified.
- **137 — Killed, often out of memory:** 128 + 9. Check `OOMKilled` in inspect (see below). This can also be an external kill, so do not assume memory until you check.
- **139 — Segmentation fault:** 128 + 11. The process crashed at the native level. Reproduce with a shell (section 6) and check whether a recent image, library, or architecture change preceded it.

OpsMate lists common causes that fit these codes, including dependencies, permissions, config, memory, disk, and port problems. [OpsMate](https://www.itops.sh/en/guides/docker-container-keeps-restarting) That list is a useful checklist when the exit code alone is ambiguous — especially 1, which could be any of them.

An illustrative example, not a reported case: if you see 127 and the logs show a shell error for a missing binary, the fix is rarely to change the restart policy. It is to correct the command, install the missing tool in the image, or fix `PATH`.

## 5. Check OOM in both places

Guides differ here. Some emphasise container-level status, others host-level evidence. Prismbyte's synthesis is to check both, in this order:

1. **Container first:** `docker inspect` and look at `OOMKilled`. If it is `true` alongside exit code 137, Docker has recorded an OOM kill for that container.
2. **Host second:** If the container status is unclear, or other containers are also dying, check the host kernel log for OOM events. ServerCare360's guide includes checking host OOM events alongside exit code and OOM status. [ServerCare360](https://servercare360.com/knowledge-base/docker/docker-container-keeps-restarting)

On Linux, that host check is typically `dmesg` filtered for OOM or killed process messages, run by someone with host access. The point of disagreement in the guides is really about starting point: container state is faster and more specific, host logs help when limits are set at the host or cgroup level and the container view is incomplete.

If it is OOM, raising a memory limit may stop the loop, but first ask why memory spiked — a leak, a large payload, or a limit that was lowered in a recent change. Raising the limit without that check can just delay the next kill.

## 6. Get a shell when the main process will not stay up

You cannot reliably `docker exec` into a container that exits in seconds. Instead, start a *new* container from the same image with a shell as the entrypoint, and run your commands manually.

Rakibul Linux covers opening a shell with a different entrypoint for this purpose. [Rakibul Linux](https://www.rakibulinux.com/blogs/docker-container-keeps-restarting-fix) ServerCare360 also includes overriding the entrypoint with a shell in its quick-reference commands. [ServerCare360](https://servercare360.com/knowledge-base/docker/docker-container-keeps-restarting)

The pattern is:

`docker run --rm -it --entrypoint /bin/sh <image>`

From there, Prismbyte's suggested manual checks are:

- Does the expected binary exist, and is it executable? (`which`, `ls -l`)
- Do the config files and mounted volumes contain what the app expects?
- Are the environment variables you *think* are set actually present? (`env`)
- Can you run the original command by hand and see the full error without Docker restarting it?

If your container depends on Compose networking, volumes, or env files, replicate those flags from your Compose service or run the shell via a Compose override. The goal is to reproduce the failing startup in an interactive session where a crash does not immediately disappear.

If `/bin/sh` is not present in a minimal image, that itself is information — you may need a debug variant of the image, or to inspect the filesystem from a separate container with the volume mounted. Do not rebuild the production image just to debug if a simpler inspection will answer the question.

## 7. Do not ignore health checks

Some guides treat health-check failures as a separate problem from restart-policy loops; others fold them into the same flow. DevToolbox's decision tree covers health-check failures alongside fast exits and OOM, [DevToolbox Blog](https://devtoolbox.dedyn.io/blog/docker-restart-loop-fix-decision-tree-guide) which reflects a practical reality: a failing health check can mark a container unhealthy, and orchestration or Compose settings may then restart or replace it, creating a loop that looks like a crash loop.

Check `docker inspect` for health status if a `HEALTHCHECK` is defined, and compare the timing in logs with timestamps. If the app starts fine manually but fails its health endpoint, the fix is the endpoint, its port, or its timing — not the restart policy.

## A short workflow you can reuse

Prismbyte's synthesis of the guides above, in order:

1. `docker ps -a` — confirm `Restarting` and note any exit code shown.
2. `docker inspect -f '{{.State.ExitCode}} {{.RestartCount}}' <container>` — record both numbers. [Hush Logs](https://hushlogs.com/blog/docker-container-keeps-restarting)
3. `docker logs --tail 100 --timestamps <container>` — capture the last crash, even mid-loop. [Rakibul Linux](https://www.rakibulinux.com/blogs/docker-container-keeps-restarting-fix)
4. `docker inspect <container>` — check `OOMKilled`, `Error`, and health status; use `docker events` if you need the timeline. [OpsMate](https://www.itops.sh/en/guides/docker-container-keeps-restarting)
5. `docker update --restart=no <container>` — break the loop so it stays down for inspection. [Hush Logs](https://hushlogs.com/blog/docker-container-keeps-restarting)
6. Match the exit code to a cause (section 4), then check OOM at container level, then host level if needed. [ServerCare360](https://servercare360.com/knowledge-base/docker/docker-container-keeps-restarting)
7. If the process will not stay up, run a shell with an overridden entrypoint and reproduce manually. [Rakibul Linux](https://www.rakibulinux.com/blogs/docker-container-keeps-restarting-fix)
8. Fix the root cause — command, config, env var, file, dependency, port, permission, memory, or health check — not just the restart policy.

## Verify the fix, then restore the policy

DevToolbox includes a post-fix verification checklist in its decision-tree guide. [DevToolbox Blog](https://devtoolbox.dedyn.io/blog/docker-restart-loop-fix-decision-tree-guide) Prismbyte's editorial version of that idea is simple:

- Start the container with `docker start -a` or your normal Compose command and watch a full startup.
- Confirm `RestartCount` stops climbing and the status stays `Up`, not `Restarting`.
- Check the logs for a clean startup with no repeated error.
- Confirm the health check, if any, passes.
- Only then restore your intended restart policy (`always`, `unless-stopped`, or `on-failure` as appropriate for the service).

If the exit code was 0 and the container is a one-off task, the correct verification may be to leave `restart: "no"` permanently. Doing nothing more — removing a policy that never belonged on a finite job — is sometimes the fix.

The loop feels urgent because the container keeps disappearing. But Docker is leaving you evidence each time: an exit code, a restart count, and logs that survive the restart. Capture those three, stop the policy from relaunching it while you work, and reproduce the startup by hand. In most cases, the cause stops being mysterious once you can watch it fail in a shell instead of through a restarting container.