import { useEffect, useMemo, useState, type ElementType, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Link, Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { Activity, ArrowLeft, ArrowRight, Baby, BatteryMedium, Brain, Check, ChevronRight, CircleAlert, Clock3, HeartHandshake, History as HistoryIcon, Home as HomeIcon, Info, Menu, Moon, Pause, Play, Plus, RotateCcw, ShieldCheck, Sparkles, Timer, Wind, X } from 'lucide-react';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';

const queryClient = new QueryClient();
const STORAGE_KEY = 'lifesum-checkins';

type CheckIn = {
  id: string; date: string; mood: number; energy: number; sleep: number; stress: number;
  symptoms: string[]; note?: string;
};

const todayLabel = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());
const readCheckIns = (): CheckIn[] => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
};
const saveCheckIns = (items: CheckIn[]) => localStorage.setItem(STORAGE_KEY, JSON.stringify(items));

const navItems = [
  { href: '/', label: 'Today', icon: HomeIcon },
  { href: '/check-in', label: 'Check-in', icon: ClipboardIcon },
  { href: '/mindfulness', label: 'Mindfulness', icon: Wind },
  { href: '/care', label: 'Care for someone', icon: HeartHandshake },
  { href: '/history', label: 'History', icon: HistoryIcon },
];
function ClipboardIcon(props: { size?: number; strokeWidth?: number }) {
  return <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={props.strokeWidth || 1.8} strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4.5V3h6v1.5M9 11h6M9 15h4" /></svg>;
}

function AppShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  return <div className="app-shell">
    <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
      <div className="brand-lockup"><span className="brand-mark"><Activity size={18} /></span><span>LIFESUM</span></div>
      <div className="sidebar-intro"><span className="eyebrow">YOUR WELLNESS JOURNAL</span><p>A gentler way to notice what your body and mind are asking for.</p></div>
      <nav className="side-nav" aria-label="Main navigation">
        {navItems.map(({ href, label, icon: Icon }) => <Link key={href} href={href} onClick={() => setMenuOpen(false)} className={`nav-link ${location === href ? 'nav-link-active' : ''}`} data-testid={`link-nav-${label.toLowerCase().replaceAll(' ', '-')}`}><Icon size={18} /><span>{label}</span>{location === href && <span className="nav-dot" />}</Link>)}
      </nav>
      <div className="sidebar-bottom"><div className="privacy-note"><ShieldCheck size={16} /><span>Your reflections stay on this device.</span></div><p className="sidebar-version">LIFESUM / PERSONAL EDITION</p></div>
    </aside>
    {menuOpen && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} data-testid="button-close-menu" />}
    <main className="main-area">
      <header className="mobile-header"><button className="icon-button" onClick={() => setMenuOpen(true)} aria-label="Open menu" data-testid="button-open-menu"><Menu size={21} /></button><div className="brand-lockup"><span className="brand-mark"><Activity size={16} /></span><span>LIFESUM</span></div><span className="mobile-header-status"><span className="pulse-dot" /> private</span></header>
      {children}
    </main>
    <nav className="bottom-nav" aria-label="Mobile navigation">{navItems.slice(0, 5).map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={`bottom-link ${location === href ? 'bottom-link-active' : ''}`} data-testid={`link-mobile-${label.toLowerCase().replaceAll(' ', '-')}`}><Icon size={19} /><span>{label === 'Care for someone' ? 'Care' : label}</span></Link>)}</nav>
  </div>;
}

function PageHeading({ kicker, title, description, action }: { kicker: string; title: ReactNode; description: string; action?: ReactNode }) {
  return <div className="page-heading"><div><span className="eyebrow">{kicker}</span><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}
function SectionLabel({ children }: { children: ReactNode }) { return <div className="section-label"><span>{children}</span><span className="section-line" /></div>; }
function ArrowLink({ href, children }: { href: string; children: ReactNode }) { return <Link href={href} className="arrow-link" data-testid={`link-${href.replace('/', '') || 'home'}-action`}>{children}<ChevronRight size={16} /></Link>; }
function Disclaimer({ compact = false }: { compact?: boolean }) {
  return <div className={`disclaimer ${compact ? 'disclaimer-compact' : ''}`}><Info size={16} /><p>{compact ? 'Wellness signals are reflections, not diagnoses. If something feels urgent or worsening, contact a healthcare professional.' : 'LIFESUM helps you notice patterns in your day. It does not diagnose, treat, or predict medical conditions. For urgent symptoms, seek immediate medical care.'}</p></div>;
}
function MetricCard({ icon: Icon, label, value, detail, tone }: { icon: ElementType; label: string; value: string; detail: string; tone: string }) {
  return <div className={`metric-card metric-${tone}`}><div className="metric-top"><span className="metric-icon"><Icon size={17} /></span><span className="metric-label">{label}</span></div><strong>{value}</strong><span className="metric-detail">{detail}</span></div>;
}

function Home() {
  const [checkIns, setCheckIns] = useState<CheckIn[]>(readCheckIns);
  const latest = checkIns[0];
  const hasToday = latest?.date === new Date().toISOString().slice(0, 10);
  return <AppShell><div className="content-wrap">
    <div className="topbar"><span className="date-stamp">{todayLabel.toUpperCase()}</span><span className="privacy-chip"><ShieldCheck size={14} /> LOCAL & PRIVATE</span></div>
    <PageHeading kicker="GOOD MORNING, ALEX" title={hasToday ? 'A little more known.' : 'How are you, really?'} description={hasToday ? 'Your reflection is here. Let it be a starting point, not a score.' : 'A two-minute pause to notice the signals beneath the noise.'} action={!hasToday && <Link href="/check-in" className="primary-button" data-testid="link-start-check-in"><Plus size={17} /> Start today’s check-in</Link>} />
    <div className="home-grid">
      <section className="snapshot-panel panel-card">
        <div className="panel-head"><div><SectionLabel>YOUR SNAPSHOT</SectionLabel><h2>{hasToday ? 'Today, in your words' : 'Begin with a small pause'}</h2></div><span className="soft-badge"><Sparkles size={13} /> {hasToday ? 'Saved locally' : '2 min'}</span></div>
        {hasToday ? <div className="metrics-grid"><MetricCard icon={Brain} label="Mood" value={`${latest.mood}/5`} detail={latest.mood >= 4 ? 'Feeling fairly steady' : 'A tender day'} tone="coral" /><MetricCard icon={BatteryMedium} label="Energy" value={`${latest.energy}/5`} detail={latest.energy >= 4 ? 'Room to move' : 'Keep it gentle'} tone="gold" /><MetricCard icon={Moon} label="Sleep" value={`${latest.sleep}/5`} detail={latest.sleep >= 4 ? 'Rest felt restorative' : 'You may need a softer pace'} tone="blue" /><MetricCard icon={Activity} label="Stress" value={`${latest.stress}/5`} detail={latest.stress <= 2 ? 'A quiet baseline' : 'Some care may help'} tone="green" /></div> : <div className="snapshot-empty"><div className="empty-orbit"><Brain size={25} /></div><p>There’s no right answer here. Just a few honest signals about your mood, energy, rest, and stress.</p><ArrowLink href="/check-in">Take the check-in</ArrowLink></div>}
      </section>
      <section className="next-panel panel-card"><SectionLabel>NEXT BEST ACTION</SectionLabel><div className="action-illustration"><div className="action-sun" /><div className="action-line line-one" /><div className="action-line line-two" /><Wind size={24} /></div><h2>{hasToday && latest.stress >= 4 ? 'Make room to exhale' : 'Give yourself a landing place'}</h2><p>{hasToday && latest.stress >= 4 ? 'Try three minutes of paced breathing before you add another thing to the day.' : 'A short grounding practice can help you arrive in the next hour with a little more space.'}</p><ArrowLink href="/mindfulness">Open a practice</ArrowLink></section>
    </div>
    <div className="home-lower"><section className="panel-card care-card"><div className="care-card-icon"><HeartHandshake size={20} /></div><div><SectionLabel>CARE MODE</SectionLabel><h2>Checking in on someone else?</h2><p>A calm observation guide for when a child or loved one feels unwell.</p><ArrowLink href="/care">Open care guide</ArrowLink></div><Baby className="care-watermark" size={92} /></section><section className="reflection-card"><div className="reflection-quote">“Small signals become useful when we meet them with curiosity.”</div><span className="eyebrow">A NOTE FROM LIFESUM</span></section></div>
    <Disclaimer compact />
    </div></AppShell>;
}

const steps = [
  { key: 'mood', title: 'Your mood', prompt: 'What is the emotional weather like right now?', options: ['Low', 'Tender', 'Okay', 'Good', 'Bright'], icon: Brain },
  { key: 'energy', title: 'Your energy', prompt: 'How much usable energy is in the room today?', options: ['Drained', 'Low', 'Steady', 'Good', 'Full'], icon: BatteryMedium },
  { key: 'sleep', title: 'Your rest', prompt: 'How did your sleep feel, beyond the number of hours?', options: ['Restless', 'Light', 'Okay', 'Restful', 'Deep'], icon: Moon },
  { key: 'stress', title: 'Your stress', prompt: 'How present does stress feel in your body today?', options: ['Quiet', 'Low', 'Noticeable', 'High', 'Loud'], icon: Activity },
  { key: 'symptoms', title: 'Anything else?', prompt: 'Are there physical signals you want to remember?', options: ['Nothing to note', 'Head or neck', 'Stomach', 'Body aches', 'Something else'], icon: CircleAlert },
];
function CheckIn() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | string[]>>({});
  const [saved, setSaved] = useState(false);
  const current = steps[step];
  const CurrentIcon = current.icon;
  const selected = answers[current.key];
  const choose = (value: number) => setAnswers(a => ({ ...a, [current.key]: value }));
  const finish = () => { const item: CheckIn = { id: crypto.randomUUID(), date: new Date().toISOString().slice(0, 10), mood: Number(answers.mood || 3), energy: Number(answers.energy || 3), sleep: Number(answers.sleep || 3), stress: Number(answers.stress || 3), symptoms: Array.isArray(answers.symptoms) ? answers.symptoms as string[] : [] }; const existing = readCheckIns().filter(x => x.date !== item.date); saveCheckIns([item, ...existing]); setSaved(true); };
  if (saved) return <AppShell><div className="content-wrap narrow-content"><div className="success-screen"><div className="success-mark"><Check size={28} /></div><span className="eyebrow">REFLECTION SAVED LOCALLY</span><h1>Thank you for<br /><em>checking in.</em></h1><p>{Number(answers.stress) >= 4 ? 'It sounds like today may benefit from a little less pressure. One small next step is enough.' : 'You made a little room to listen. That is a meaningful thing to do for yourself.'}</p><div className="success-actions"><Link href="/" className="primary-button" data-testid="link-checkin-dashboard">Back to today</Link><button className="secondary-button" onClick={() => { setAnswers({}); setStep(0); setSaved(false); }} data-testid="button-repeat-checkin">Check in again</button></div><Disclaimer /></div></div></AppShell>;
  return <AppShell><div className="content-wrap narrow-content">
    <div className="topbar"><Link href="/" className="back-link" data-testid="link-checkin-back"><ArrowLeft size={16} /> Today</Link><span className="step-count">0{step + 1} / 05</span></div>
    <div className="checkin-progress"><span style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>
    <div className="checkin-intro"><span className="eyebrow">DAILY CHECK-IN</span><h1>A moment to<br /><em>notice.</em></h1><p>No tests, no perfect answers. Just a quick guided reflection on how you are doing.</p></div>
    <section className="question-card panel-card"><div className="question-icon"><CurrentIcon size={24} /></div><span className="eyebrow">STEP {step + 1} OF {steps.length}</span><h2>{current.title}</h2><p className="question-prompt">{current.prompt}</p><div className="option-list">{current.options.map((option, i) => <button key={option} className={`option-button ${selected === i + 1 ? 'option-selected' : ''}`} onClick={() => choose(i + 1)} data-testid={`button-option-${current.key}-${i + 1}`}><span className="option-number">0{i + 1}</span><span>{option}</span>{selected === i + 1 && <Check size={17} />}</button>)}</div><div className="question-nav"><button className="secondary-button" disabled={step === 0} onClick={() => setStep(s => s - 1)} data-testid="button-checkin-previous"><ArrowLeft size={16} /> Previous</button>{step < steps.length - 1 ? <button className="primary-button" disabled={!selected} onClick={() => setStep(s => s + 1)} data-testid="button-checkin-next">Continue <ArrowRight size={16} /></button> : <button className="primary-button" disabled={!selected} onClick={finish} data-testid="button-checkin-save">Save reflection <Check size={16} /></button>}</div></section>
    <p className="form-footnote"><ShieldCheck size={14} /> Saved only to this browser · You can clear it anytime</p>
  </div></AppShell>;
}

function Mindfulness() {
  const [seconds, setSeconds] = useState(60); const [running, setRunning] = useState(false); const [duration, setDuration] = useState(60);
  useEffect(() => { if (!running) return; const id = window.setInterval(() => setSeconds(s => { if (s <= 1) { setRunning(false); return 0; } return s - 1; }), 1000); return () => clearInterval(id); }, [running]);
  const progress = ((duration - seconds) / duration) * 100;
  return <AppShell><div className="content-wrap">
    <div className="topbar"><span className="date-stamp">PRACTICES FOR RIGHT NOW</span><span className="soft-badge"><Wind size={14} /> NO EXPERIENCE NEEDED</span></div>
    <PageHeading kicker="MINDFULNESS" title={<>Make a little<br /><em>room.</em></>} description="Short, quiet practices for the moments when your thoughts are moving faster than you are." />
    <div className="practice-layout"><section className="breath-card panel-card"><div className="breath-card-head"><div><SectionLabel>GUIDED BREATHING</SectionLabel><h2>One minute to arrive</h2></div><span className="practice-tag"><Timer size={14} /> {duration / 60} min</span></div><div className={`breath-orb ${running ? 'breath-orb-running' : ''}`}><div className="breath-orb-inner"><span>{seconds === 0 ? 'Done' : running ? (seconds % 8 < 4 ? 'Breathe in' : 'Breathe out') : 'Ready?'}</span><strong>{seconds === 0 ? '✓' : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`}</strong></div></div><div className="timer-track"><span style={{ width: `${progress}%` }} /></div><div className="timer-controls"><button className="primary-button" onClick={() => setRunning(r => !r)} data-testid="button-timer-toggle">{running ? <Pause size={17} /> : <Play size={17} />}{running ? 'Pause' : seconds === 0 ? 'Start again' : 'Begin'}</button><button className="icon-button" onClick={() => { setRunning(false); setSeconds(duration); }} aria-label="Reset timer" data-testid="button-timer-reset"><RotateCcw size={18} /></button></div><div className="duration-switcher"><span>Practice length</span>{[60, 180, 300].map(n => <button key={n} className={duration === n ? 'duration-active' : ''} onClick={() => { setDuration(n); setSeconds(n); setRunning(false); }} data-testid={`button-duration-${n}`}>{n / 60} min</button>)}</div></section><div className="practice-list"><SectionLabel>OTHER WAYS IN</SectionLabel><PracticeRow icon={CircleAlert} title="5–4–3–2–1 grounding" detail="Name what your senses can find" time="2 min" /><PracticeRow icon={Moon} title="Body scan, seated" detail="Notice tension without fixing it" time="4 min" /><PracticeRow icon={Sparkles} title="A kinder reframe" detail="Untangle one thought with curiosity" time="3 min" /></div></div>
    <div className="practice-note"><ShieldCheck size={17} /><div><strong>Stop if this feels uncomfortable.</strong><span>Mindfulness is an invitation, not a requirement. You are in charge of your pace.</span></div></div>
  </div></AppShell>;
}
function PracticeRow({ icon: Icon, title, detail, time }: { icon: ElementType; title: string; detail: string; time: string }) { return <button className="practice-row" data-testid={`button-practice-${title.toLowerCase().replaceAll(' ', '-')}`}><span className="practice-row-icon"><Icon size={18} /></span><span className="practice-row-copy"><strong>{title}</strong><span>{detail}</span></span><span className="practice-time">{time}</span><ChevronRight size={16} /></button>; }

function Care() {
  const [selected, setSelected] = useState<string[]>([]); const [showGuidance, setShowGuidance] = useState(false);
  const observations = ['Breathing looks difficult', 'Very sleepy or hard to wake', 'Not keeping fluids down', 'New or spreading rash', 'Pain seems severe', 'None of these'];
  const toggle = (item: string) => setSelected(s => item === 'None of these' ? ['None of these'] : s.includes(item) ? s.filter(x => x !== item) : [...s.filter(x => x !== 'None of these'), item]);
  const redFlag = selected.length > 0 && !selected.includes('None of these');
  return <AppShell><div className="content-wrap">
    <div className="topbar"><Link href="/" className="back-link" data-testid="link-care-back"><ArrowLeft size={16} /> Today</Link><span className="privacy-chip"><ShieldCheck size={14} /> OBSERVATION MODE</span></div>
    <PageHeading kicker="CARE MODE" title={<>When someone<br /><em>feels unwell.</em></>} description="A calm way to organize what you are seeing. This is not a diagnostic tool." />
    <div className="care-layout"><section className="care-form panel-card"><div className="care-form-top"><span className="care-badge"><Baby size={17} /> For a child or loved one</span><span className="eyebrow">01 / OBSERVE</span></div><h2>What are you noticing?</h2><p>Select anything that feels relevant right now. Trust your instincts, too.</p><div className="observation-list">{observations.map(item => <button key={item} onClick={() => toggle(item)} className={`observation-button ${selected.includes(item) ? 'observation-selected' : ''}`} data-testid={`button-observation-${item.toLowerCase().replaceAll(' ', '-')}`}><span className="checkbox-mark">{selected.includes(item) && <Check size={13} />}</span>{item}</button>)}</div><button className="primary-button full-button" onClick={() => setShowGuidance(true)} data-testid="button-see-guidance">See calm guidance <ArrowRight size={16} /></button></section><aside className={`guidance-card ${redFlag ? 'guidance-alert' : ''}`}><span className="eyebrow">{redFlag ? 'PAUSE HERE' : 'A HELPFUL REMINDER'}</span>{redFlag ? <><CircleAlert size={25} /><h2>Some observations deserve prompt medical attention.</h2><p>Contact a healthcare professional now for advice. If breathing is severely difficult, they are unresponsive, or you believe there is immediate danger, call emergency services.</p><button className="secondary-button light-button" onClick={() => setShowGuidance(true)} data-testid="button-red-flag-guidance">Read urgent guidance <ChevronRight size={16} /></button></> : <><HeartHandshake size={26} /><h2>You know them best.</h2><p>Notice their breathing, responsiveness, hydration, and how symptoms change. A written timeline can help you speak clearly with a clinician.</p><div className="guidance-divider" /><span className="guidance-small">If you are worried, it is okay to ask for help even when you cannot name exactly why.</span></>}</aside></div>
    {showGuidance && <div className="care-callout"><div><span className="eyebrow">NEXT STEP</span><h3>{redFlag ? 'Call your healthcare professional.' : 'Keep observing with care.'}</h3><p>{redFlag ? 'Share what you noticed, when it started, and whether it is changing. For immediate danger, contact emergency services.' : 'Offer fluids if appropriate, rest, and check in again. If symptoms worsen or you remain concerned, contact a healthcare professional.'}</p></div><button className="icon-button" onClick={() => setShowGuidance(false)} aria-label="Close guidance" data-testid="button-close-guidance"><X size={18} /></button></div>}
    <Disclaimer />
  </div></AppShell>;
}

function HistoryPage() {
  const [items, setItems] = useState<CheckIn[]>(readCheckIns);
  const clearHistory = () => { if (window.confirm('Clear all saved reflections from this device?')) { saveCheckIns([]); setItems([]); } };
  const avg = useMemo(() => items.length ? Math.round(items.reduce((a, x) => a + x.mood + x.energy + x.sleep + (6 - x.stress), 0) / (items.length * 4) * 10) / 10 : 0, [items]);
  return <AppShell><div className="content-wrap">
    <div className="topbar"><span className="date-stamp">YOUR PERSONAL RECORD</span>{items.length > 0 && <button className="text-button" onClick={clearHistory} data-testid="button-clear-history">Clear reflections</button>}</div>
    <PageHeading kicker="HISTORY & REFLECTION" title={<>Patterns, not<br /><em>performance.</em></>} description="Look back with kindness. A trend is simply a prompt to get curious." />
    {items.length ? <><div className="history-overview"><div className="history-score"><span className="eyebrow">RECENT WELLNESS SIGNAL</span><strong>{avg}<small>/5</small></strong><span>based on {items.length} reflection{items.length === 1 ? '' : 's'}</span></div><div className="mini-bars">{items.slice(0, 7).reverse().map((item, i) => <div className="bar-column" key={item.id}><div className="bar-track"><span style={{ height: `${Math.max(18, (item.mood + item.energy) / 10 * 100)}%` }} /></div><small>{i === items.slice(0, 7).length - 1 ? 'now' : `-${items.slice(0, 7).length - 1 - i}`}</small></div>)}</div><div className="history-insight"><Sparkles size={18} /><p><strong>A place to begin:</strong> Compare your energy with your sleep. What changes when you give rest a little more room?</p></div></div><section className="history-list"><SectionLabel>RECENT REFLECTIONS</SectionLabel>{items.slice(0, 10).map(item => <div className="history-row" key={item.id} data-testid={`row-history-${item.id}`}><div className="history-date"><strong>{new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(new Date(item.date + 'T12:00:00'))}</strong><span>{new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(new Date(item.date + 'T12:00:00'))}</span></div><div className="history-pills"><span>Mood {item.mood}/5</span><span>Energy {item.energy}/5</span><span>Sleep {item.sleep}/5</span></div><span className="history-status"><Check size={14} /> Saved locally</span></div>)}</section></> : <div className="history-empty panel-card"><div className="empty-orbit"><HistoryIcon size={26} /></div><h2>Your story starts here.</h2><p>After your first check-in, this space will hold gentle snapshots of how your days have been feeling.</p><Link href="/check-in" className="primary-button" data-testid="link-history-first-checkin">Make a first reflection <ArrowRight size={16} /></Link></div>}
    <Disclaimer compact />
  </div></AppShell>;
}

function NotFound() { return <AppShell><div className="content-wrap"><div className="history-empty panel-card"><span className="eyebrow">404</span><h2>That page wandered off.</h2><ArrowLink href="/">Return to today</ArrowLink></div></div></AppShell>; }
function Router() { return <Switch><Route path="/" component={Home} /><Route path="/check-in" component={CheckIn} /><Route path="/mindfulness" component={Mindfulness} /><Route path="/care" component={Care} /><Route path="/history" component={HistoryPage} /><Route component={NotFound} /></Switch>; }
function App() { return <QueryClientProvider client={queryClient}><TooltipProvider><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><ErrorBoundary><Router /></ErrorBoundary></WouterRouter><Toaster /></TooltipProvider></QueryClientProvider>; }
export default App;
