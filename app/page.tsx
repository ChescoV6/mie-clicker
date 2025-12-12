"use client"

import type React from "react"

import { useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import Image from "next/image"
import { Sparkles, Zap, Flame, Trophy, TrendingUp, Star, Rocket, Crown } from "lucide-react"

interface Upgrade {
  id: string
  name: string
  cost: number
  clickPower: number
  owned: number
  icon: React.ReactNode
}

interface AutoClicker {
  id: string
  name: string
  cost: number
  miePerSecond: number
  owned: number
  icon: React.ReactNode
}

interface Achievement {
  id: string
  name: string
  description: string
  threshold: number
  unlocked: boolean
}

interface Particle {
  id: number
  x: number
  y: number
  angle: number
  color: string
}

export default function MieClicker() {
  const [clicks, setClicks] = useState(0)
  const [clickPower, setClickPower] = useState(1)
  const [totalClicks, setTotalClicks] = useState(0)
  const [floatingNumbers, setFloatingNumbers] = useState<{ id: number; value: number; x: number; y: number }[]>([])
  const [particles, setParticles] = useState<Particle[]>([])
  const [combo, setCombo] = useState(0)
  const [comboTimer, setComboTimer] = useState<NodeJS.Timeout | null>(null)
  const [isShaking, setIsShaking] = useState(false)

  const [upgrades, setUpgrades] = useState<Upgrade[]>([
    {
      id: "basic",
      name: "Better Clicks",
      cost: 10,
      clickPower: 1,
      owned: 0,
      icon: <Sparkles className="size-5" />,
    },
    {
      id: "advanced",
      name: "Power Clicks",
      cost: 100,
      clickPower: 5,
      owned: 0,
      icon: <Zap className="size-5" />,
    },
    {
      id: "mega",
      name: "Mega Clicks",
      cost: 1000,
      clickPower: 25,
      owned: 0,
      icon: <Flame className="size-5" />,
    },
    {
      id: "ultra",
      name: "Ultra Clicks",
      cost: 10000,
      clickPower: 100,
      owned: 0,
      icon: <Star className="size-5" />,
    },
  ])

  const [autoClickers, setAutoClickers] = useState<AutoClicker[]>([
    {
      id: "auto1",
      name: "Auto Clicker",
      cost: 50,
      miePerSecond: 1,
      owned: 0,
      icon: <Sparkles className="size-5" />,
    },
    {
      id: "auto2",
      name: "Mega Auto",
      cost: 500,
      miePerSecond: 10,
      owned: 0,
      icon: <Zap className="size-5" />,
    },
    {
      id: "auto3",
      name: "Ultra Auto",
      cost: 5000,
      miePerSecond: 100,
      owned: 0,
      icon: <Flame className="size-5" />,
    },
    {
      id: "auto4",
      name: "Quantum Auto",
      cost: 50000,
      miePerSecond: 1000,
      owned: 0,
      icon: <Rocket className="size-5" />,
    },
  ])

  const [achievements, setAchievements] = useState<Achievement[]>([
    { id: "first", name: "First Click", description: "Click once", threshold: 1, unlocked: false },
    { id: "hundred", name: "Century", description: "Reach 100 mies", threshold: 100, unlocked: false },
    { id: "thousand", name: "Millionaire", description: "Reach 1,000 mies", threshold: 1000, unlocked: false },
    { id: "tenk", name: "Big League", description: "Reach 10,000 mies", threshold: 10000, unlocked: false },
    { id: "hundredk", name: "Legend", description: "Reach 100,000 mies", threshold: 100000, unlocked: false },
    { id: "million", name: "Mie Master", description: "Reach 1,000,000 mies", threshold: 1000000, unlocked: false },
  ])

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const rect = e.currentTarget.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      setIsShaking(true)
      setTimeout(() => setIsShaking(false), 100)

      setCombo((prev) => prev + 1)
      if (comboTimer) clearTimeout(comboTimer)
      const timer = setTimeout(() => setCombo(0), 1000)
      setComboTimer(timer)

      const bonusMultiplier = Math.floor(combo / 10) + 1
      const earnedClicks = clickPower * bonusMultiplier

      setClicks((prev) => prev + earnedClicks)
      setTotalClicks((prev) => prev + earnedClicks)

      const id = Date.now()
      setFloatingNumbers((prev) => [...prev, { id, value: earnedClicks, x, y }])
      setTimeout(() => {
        setFloatingNumbers((prev) => prev.filter((num) => num.id !== id))
      }, 1000)

      const colors = ["#a855f7", "#ec4899", "#06b6d4", "#10b981", "#f59e0b", "#ef4444"]
      const particleCount = Math.min(12, 8 + Math.floor(combo / 20))
      const newParticles: Particle[] = Array.from({ length: particleCount }, (_, i) => ({
        id: Date.now() + i,
        x,
        y,
        angle: (360 / particleCount) * i,
        color: colors[Math.floor(Math.random() * colors.length)],
      }))

      setParticles((prev) => [...prev, ...newParticles])
      setTimeout(() => {
        setParticles((prev) => prev.filter((p) => !newParticles.find((np) => np.id === p.id)))
      }, 600)
    },
    [clickPower, combo, comboTimer],
  )

  const buyUpgrade = (upgrade: Upgrade) => {
    if (clicks >= upgrade.cost) {
      setClicks((prev) => prev - upgrade.cost)
      setClickPower((prev) => prev + upgrade.clickPower)
      setUpgrades((prev) =>
        prev.map((u) => (u.id === upgrade.id ? { ...u, owned: u.owned + 1, cost: Math.floor(u.cost * 1.5) } : u)),
      )
    }
  }

  const buyAutoClicker = (autoClicker: AutoClicker) => {
    if (clicks >= autoClicker.cost) {
      setClicks((prev) => prev - autoClicker.cost)
      setAutoClickers((prev) =>
        prev.map((a) => (a.id === autoClicker.id ? { ...a, owned: a.owned + 1, cost: Math.floor(a.cost * 1.5) } : a)),
      )
    }
  }

  useEffect(() => {
    const totalMiePerSecond = autoClickers.reduce((sum, auto) => sum + auto.miePerSecond * auto.owned, 0)

    if (totalMiePerSecond > 0) {
      const interval = setInterval(() => {
        setClicks((prev) => prev + totalMiePerSecond / 10)
        setTotalClicks((prev) => prev + totalMiePerSecond / 10)
      }, 100)

      return () => clearInterval(interval)
    }
  }, [autoClickers])

  useEffect(() => {
    setAchievements((prev) =>
      prev.map((achievement) => {
        if (!achievement.unlocked && totalClicks >= achievement.threshold) {
          setTimeout(() => {
            const achievementEl = document.getElementById(`achievement-${achievement.id}`)
            if (achievementEl) {
              achievementEl.classList.add("animate-bounce")
              setTimeout(() => achievementEl.classList.remove("animate-bounce"), 1000)
            }
          }, 100)
          return { ...achievement, unlocked: true }
        }
        return achievement
      }),
    )
  }, [totalClicks])

  const miePerSecond = autoClickers.reduce((sum, auto) => sum + auto.miePerSecond * auto.owned, 0)
  const unlockedAchievements = achievements.filter((a) => a.unlocked).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 text-center">
          <h1 className="mb-2 animate-fade-in text-balance font-sans text-5xl font-bold tracking-tight text-foreground md:text-6xl">
            Mie Clicker
          </h1>
          <p className="text-lg text-muted-foreground">Click to gain mies and unlock upgrades</p>
          <div className="mt-3 flex items-center justify-center gap-2 text-sm text-accent">
            <Trophy className="size-4" />
            <span>
              {unlockedAchievements} / {achievements.length} Achievements
            </span>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card className="overflow-hidden border-border bg-card/50 p-8 backdrop-blur-sm">
              <div className="mb-6 text-center">
                <div className="mb-2 bg-gradient-to-br from-primary to-accent bg-clip-text text-6xl font-bold tabular-nums text-transparent">
                  {Math.floor(clicks).toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">Total Mies</div>
                <div className="mt-2 flex items-center justify-center gap-2">
                  <TrendingUp className="size-4 text-accent" />
                  <span className="text-lg font-medium text-accent">{miePerSecond.toLocaleString()} per second</span>
                </div>
                {combo > 5 && (
                  <div className="mt-2 animate-pulse text-xl font-bold text-pink-500">
                    {combo}x COMBO! {Math.floor(combo / 10) > 0 && `(${Math.floor(combo / 10) + 1}x Multiplier)`}
                  </div>
                )}
              </div>

              <div className="relative flex justify-center">
                <button
                  onClick={handleClick}
                  className={`group relative overflow-hidden rounded-2xl transition-all duration-200 hover:scale-105 active:scale-95 ${
                    isShaking ? "animate-shake" : ""
                  }`}
                  style={{ width: 320, height: 320 }}
                >
                  <div className="relative size-full overflow-hidden rounded-2xl border-4 border-primary shadow-2xl shadow-primary/30 transition-shadow group-hover:shadow-primary/50">
                    <Image src="/images/mie.png" alt="Click me!" fill className="object-cover" priority />
                  </div>
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/0 via-primary/0 to-accent/0 transition-all duration-300 group-hover:from-primary/20 group-hover:via-accent/10 group-hover:to-primary/20" />
                  <div className="absolute inset-0 animate-pulse-ring rounded-2xl border-2 border-primary/50" />
                </button>

                {particles.map((particle) => (
                  <div
                    key={particle.id}
                    className="pointer-events-none absolute size-3 animate-particle-burst rounded-full shadow-lg"
                    style={{
                      left: particle.x,
                      top: particle.y,
                      backgroundColor: particle.color,
                      transform: `rotate(${particle.angle}deg) translateY(-80px)`,
                      boxShadow: `0 0 10px ${particle.color}`,
                    }}
                  />
                ))}

                {floatingNumbers.map((num) => (
                  <div
                    key={num.id}
                    className="pointer-events-none absolute animate-float-up text-3xl font-bold text-primary drop-shadow-[0_0_10px_rgba(168,85,247,0.8)]"
                    style={{
                      left: num.x,
                      top: num.y,
                    }}
                  >
                    +{num.value.toLocaleString()}
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-center gap-6 text-center text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Zap className="size-4 text-primary" />
                  <span>Click Power: {clickPower.toLocaleString()}</span>
                </div>
                <div className="h-4 w-px bg-border" />
                <div className="flex items-center gap-2">
                  <Crown className="size-4 text-accent" />
                  <span>Total: {Math.floor(totalClicks).toLocaleString()}</span>
                </div>
              </div>
            </Card>

            <Card className="mt-6 border-border bg-card/50 p-6 backdrop-blur-sm">
              <h2 className="mb-4 flex items-center gap-2 text-2xl font-bold text-foreground">
                <Trophy className="size-6 text-accent" />
                Achievements
              </h2>
              <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
                {achievements.map((achievement) => (
                  <div
                    key={achievement.id}
                    id={`achievement-${achievement.id}`}
                    className={`rounded-xl border p-3 text-center transition-all duration-300 ${
                      achievement.unlocked
                        ? "border-accent bg-gradient-to-br from-accent/20 to-primary/10 shadow-lg shadow-accent/30"
                        : "border-border bg-secondary/30 opacity-40"
                    }`}
                  >
                    <div className="mb-1 text-2xl">{achievement.unlocked ? "🏆" : "🔒"}</div>
                    <div className="text-xs font-semibold">{achievement.name}</div>
                    <div className="mt-1 text-[10px] text-muted-foreground">{achievement.description}</div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-border bg-card/50 p-6 backdrop-blur-sm">
              <h2 className="mb-4 text-2xl font-bold text-foreground">Click Upgrades</h2>
              <div className="space-y-3">
                {upgrades.map((upgrade) => (
                  <Button
                    key={upgrade.id}
                    onClick={() => buyUpgrade(upgrade)}
                    disabled={clicks < upgrade.cost}
                    className="group w-full justify-between bg-secondary/80 text-secondary-foreground transition-all duration-300 hover:scale-[1.02] hover:bg-secondary hover:shadow-lg hover:shadow-primary/20 disabled:opacity-40 disabled:hover:scale-100"
                    variant="secondary"
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-primary/10 p-2 transition-colors group-hover:bg-primary/20">
                        {upgrade.icon}
                      </div>
                      <div className="text-left">
                        <div className="font-semibold">{upgrade.name}</div>
                        <div className="text-xs text-muted-foreground">
                          +{upgrade.clickPower.toLocaleString()} per click
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold">{upgrade.cost.toLocaleString()}</div>
                      <div className="text-xs text-muted-foreground">Owned: {upgrade.owned}</div>
                    </div>
                  </Button>
                ))}
              </div>
            </Card>

            <Card className="border-border bg-card/50 p-6 backdrop-blur-sm">
              <h2 className="mb-4 text-2xl font-bold text-foreground">Auto Clickers</h2>
              <div className="space-y-3">
                {autoClickers.map((auto) => (
                  <Button
                    key={auto.id}
                    onClick={() => buyAutoClicker(auto)}
                    disabled={clicks < auto.cost}
                    className="group w-full justify-between bg-secondary/80 text-secondary-foreground transition-all duration-300 hover:scale-[1.02] hover:bg-secondary hover:shadow-lg hover:shadow-accent/20 disabled:opacity-40 disabled:hover:scale-100"
                    variant="secondary"
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-lg bg-accent/10 p-2 transition-colors group-hover:bg-accent/20">
                        {auto.icon}
                      </div>
                      <div className="text-left">
                        <div className="font-semibold">{auto.name}</div>
                        <div className="text-xs text-muted-foreground">+{auto.miePerSecond.toLocaleString()}/s</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold">{auto.cost.toLocaleString()}</div>
                      <div className="text-xs text-muted-foreground">Owned: {auto.owned}</div>
                    </div>
                  </Button>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
