import { useEffect, useState } from 'react'

// 8 張照片，每張兩份，共 16 張（src/assets/cards/1.jpg ~ 8.jpg）
const SYMBOLS = Object.values(
  import.meta.glob('./assets/cards/*.jpg', { eager: true, import: 'default' }),
)

// 音效（public/sounds/）
const SOUNDS = {
  match: new Audio(`${import.meta.env.BASE_URL}sounds/match.mp3`),
  win: new Audio(`${import.meta.env.BASE_URL}sounds/win.mp3`),
}

function playSound(name) {
  const audio = SOUNDS[name]
  try {
    audio.currentTime = 0
    const p = audio.play()
    if (p) p.catch(() => {}) // 瀏覽器拒絕播放時安靜略過
  } catch {
    // 不支援音效時略過
  }
}

function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function newDeck() {
  return shuffle([...SYMBOLS, ...SYMBOLS]).map((symbol, id) => ({
    id,
    symbol,
    matched: false,
  }))
}

function formatTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0')
  const s = String(sec % 60).padStart(2, '0')
  return `${m}:${s}`
}

export default function App() {
  const [cards, setCards] = useState(newDeck)
  const [flipped, setFlipped] = useState([]) // 目前翻開、尚未判定的牌（最多兩張）
  const [moves, setMoves] = useState(0)
  const [seconds, setSeconds] = useState(0)
  const [started, setStarted] = useState(false)

  const done = cards.every((c) => c.matched)

  // 計時：第一次翻牌開始，全部消除後停止
  useEffect(() => {
    if (!started || done) return
    const t = setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => clearInterval(t)
  }, [started, done])

  // 全部完成時播放勝利旋律
  useEffect(() => {
    if (done) playSound('win')
  }, [done])

  // 翻開兩張後判定
  useEffect(() => {
    if (flipped.length !== 2) return
    const [a, b] = flipped
    const same = cards[a].symbol === cards[b].symbol
    const t = setTimeout(
      () => {
        if (same) {
          setCards((prev) =>
            prev.map((c) => (c.id === a || c.id === b ? { ...c, matched: true } : c)),
          )
        }
        setFlipped([])
      },
      same ? 400 : 800,
    )
    return () => clearTimeout(t)
  }, [flipped, cards])

  function handleClick(index) {
    if (flipped.length === 2) return
    if (flipped.includes(index) || cards[index].matched) return
    if (!started) setStarted(true)
    const next = [...flipped, index]
    setFlipped(next)
    if (next.length === 2) {
      setMoves((m) => m + 1)
      // 配對成功：在點擊當下播放「叮」
      if (cards[next[0]].symbol === cards[next[1]].symbol) playSound('match')
    }
  }

  function restart() {
    setCards(newDeck())
    setFlipped([])
    setMoves(0)
    setSeconds(0)
    setStarted(false)
  }

  return (
    <main className="app">
      <h1>記憶翻牌</h1>

      <div className="stats">
        <span>步數：{moves}</span>
        <span>時間：{formatTime(seconds)}</span>
        <button className="btn ghost" onClick={restart}>
          重新開始
        </button>
      </div>

      <div className="board">
        {cards.map((card, i) => {
          const open = flipped.includes(i)
          return (
            <button
              key={card.id}
              className={`card ${open ? 'open' : ''} ${card.matched ? 'matched' : ''}`}
              onClick={() => handleClick(i)}
              disabled={card.matched}
              aria-label={open ? `照片 ${SYMBOLS.indexOf(card.symbol) + 1}` : '未翻開的牌'}
            >
              <span className="inner">
                <span className="face back">?</span>
                <span className="face front">
                  <img src={card.symbol} alt="" draggable="false" />
                </span>
              </span>
            </button>
          )
        })}
      </div>

      {done && (
        <div className="overlay">
          <div className="dialog">
            <h2>🎉 完成！</h2>
            <p>
              共 {moves} 步，用時 {formatTime(seconds)}
            </p>
            <button className="btn" onClick={restart}>
              重新開始
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
