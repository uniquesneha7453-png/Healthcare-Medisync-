import { useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Activity, ArrowRight, Bot, CalendarDays, Check, ChevronRight, CircleDollarSign, HeartPulse, Hospital, Menu, ReceiptText, ShieldCheck, Sparkles, Stethoscope, TrendingUp, UserRoundCheck, Users, X } from 'lucide-react'

const reveal = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.2 }, transition: { duration: 0.55 } }

function Logo({ light = false }) {
  return <Link className={`brand ${light ? 'brand-light' : ''}`} to="/" aria-label="MediSync AI home"><span className="brand-mark"><HeartPulse size={23} /></span><span>MediSync <b>AI</b></span></Link>
}

function Navbar() {
  const [open, setOpen] = useState(false)
  return <header className="navbar"><div className="nav-inner">
    <Logo />
    <nav className={open ? 'nav-links open' : 'nav-links'}><Link to="/" onClick={() => setOpen(false)}>Home</Link><a href="/#about" onClick={() => setOpen(false)}>About</a><a href="/#features" onClick={() => setOpen(false)}>Solutions</a><a href="/#ai" onClick={() => setOpen(false)}>AI Features</a><a href="/#pricing" onClick={() => setOpen(false)}>Pricing</a><a href="/#contact" onClick={() => setOpen(false)}>Contact</a></nav>
    <div className="nav-actions"><Link className="btn btn-ghost" to="/login">Log in</Link><Link className="btn btn-primary" to="/register">Get started <ArrowRight size={16} /></Link></div>
    <button className="menu-button" onClick={() => setOpen(!open)} aria-label="Toggle navigation">{open ? <X /> : <Menu />}</button>
  </div></header>
}

function DashboardPreview() {
  return <motion.div className="dashboard-shell" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.7 }}>
    <aside className="dash-sidebar"><Logo /><div className="dash-menu"><span className="active"><Activity size={16} /> Overview</span><span><CalendarDays size={16} /> Appointments</span><span><Users size={16} /> Patients</span><span><Stethoscope size={16} /> Doctors</span><span><ReceiptText size={16} /> Billing</span></div></aside>
    <div className="dash-main"><div className="dash-top"><div><small>Monday, 10 December</small><h3>Good morning, Dr. Maya</h3></div><div className="avatar">MS</div></div>
      <div className="stat-grid"><div><span className="icon-chip blue"><Users /></span><small>Total patients</small><strong>2,847</strong><em>+12.5%</em></div><div><span className="icon-chip cyan"><CalendarDays /></span><small>Appointments</small><strong>186</strong><em>+8.2%</em></div><div><span className="icon-chip violet"><CircleDollarSign /></span><small>Revenue</small><strong>₹4.8L</strong><em>+18.4%</em></div></div>
      <div className="dash-content"><div className="chart-card"><div className="card-heading"><div><small>Patient flow</small><strong>Weekly overview</strong></div><span>7 days</span></div><div className="bar-chart">{[45,68,54,82,74,92,64].map((height,i)=><div key={i}><span style={{height:`${height}%`}}/><small>{['M','T','W','T','F','S','S'][i]}</small></div>)}</div></div>
      <div className="appointment-card"><div className="card-heading"><div><small>Today</small><strong>Appointments</strong></div></div>{[['09:30','Arjun Mehta','Cardiology'],['11:00','Riya Kapoor','Neurology'],['13:30','Kabir Shah','Orthopedics']].map(item=><div className="mini-appointment" key={item[0]}><b>{item[0]}</b><div><strong>{item[1]}</strong><small>{item[2]}</small></div><ChevronRight size={16}/></div>)}</div></div>
    </div>
  </motion.div>
}

function Home() {
  const features = [[Users,'Patient management','Unified profiles, visit history and authorized document access.'],[Stethoscope,'Clinical workflows','Consultation notes, prescriptions and role-aware record access.'],[CalendarDays,'Smart appointments','Specialty search, availability and conflict-safe scheduling.'],[ReceiptText,'Billing & payments','Deterministic invoices, receipts and revenue tracking.'],[ShieldCheck,'Secure administration','RBAC, audit trails and configurable hospital operations.'],[TrendingUp,'Hospital analytics','Appointment trends, department performance and busy-period insights.']]
  const engines = [[Bot,'MediBot','Conversational support for services, navigation and permitted staff queries.','Ask about appointments'],[CalendarDays,'Smart Appointments','Search real availability and explain the best available options.','Find the next cardiology slot'],[HeartPulse,'Record Summarizer','Create source-linked clinical drafts for doctor review.','Summarize patient history'],[TrendingUp,'Hospital Intelligence','Turn aggregated operations data into practical reports.','Analyze this month'],[CircleDollarSign,'Smart Billing','Detect missing fields and duplicates for human billing review.','Review outstanding invoices']]
  return <>
    <Navbar />
    <main>
      <section className="hero-section"><div className="hero-orb orb-one"/><div className="hero-orb orb-two"/><div className="container hero-grid">
        <motion.div className="hero-copy" initial={{opacity:0,x:-25}} animate={{opacity:1,x:0}} transition={{duration:.65}}><div className="eyebrow"><Sparkles size={15}/> The future of connected care</div><h1>Transforming healthcare through <span>intelligent technology.</span></h1><p>MediSync AI unifies patient care, clinical workflows, appointments and hospital operations on one secure, intelligent platform.</p><div className="hero-actions"><a className="btn btn-primary btn-large" href="#features">Explore platform <ArrowRight size={18}/></a><a className="btn btn-outline btn-large" href="#contact">Request a demo</a></div><div className="trust-row"><div className="avatars"><i>AM</i><i>RK</i><i>PS</i></div><span><b>Trusted by care teams</b><small>Built for modern hospitals</small></span></div></motion.div>
        <div className="hero-visual"><DashboardPreview/></div>
      </div></section>
      <section className="stats-strip"><div className="container stats-grid">{[['99.9%','Platform uptime'],['40%','Less admin workload'],['5','Connected AI engines'],['1','Unified hospital platform']].map(([v,l])=><div key={l}><strong>{v}</strong><span>{l}</span></div>)}</div></section>
      <section className="section" id="about"><div className="container split-section"><motion.div {...reveal}><div className="section-label">Why MediSync AI</div><h2>One connected ecosystem for every care journey</h2><p className="section-copy">Move beyond disconnected tools. MediSync AI connects every appointment, record, prescription and operational decision in a secure, role-aware workspace.</p><div className="benefit-list">{['Patient-first digital experience','Connected clinical and administrative workflows','Human-approved AI assistance','Actionable operational intelligence'].map(item=><div key={item}><span><Check size={15}/></span>{item}</div>)}</div></motion.div><motion.div className="about-visual" {...reveal}><div className="pulse-card"><span><HeartPulse/></span><div><small>Patient status</small><strong>Care journey complete</strong></div><b>92%</b></div><div className="network-card"><div className="network-line"/>{[['Patient','blue'],['Doctor','cyan'],['Hospital','navy'],['Billing','violet']].map(([n,c],i)=><div className={`network-node ${c}`} key={n}><span>{i===0?<UserRoundCheck/>:i===1?<Stethoscope/>:i===2?<Hospital/>:<ReceiptText/>}</span><small>{n}</small></div>)}</div></motion.div></div></section>
      <section className="section section-soft" id="features"><div className="container"><motion.div className="section-heading" {...reveal}><div><div className="section-label">Complete hospital platform</div><h2>Everything your hospital needs,<br/>working together</h2></div><p>From first appointment to final payment, every workflow stays connected and secure.</p></motion.div><div className="feature-grid">{features.map(([Icon,title,text])=><motion.article className="feature-card" key={title} {...reveal}><span className="feature-icon"><Icon/></span><h3>{title}</h3><p>{text}</p><a href="/register">Learn more <ArrowRight size={14}/></a></motion.article>)}</div></div></section>
      <section className="section" id="ai"><div className="container"><motion.div className="section-heading centered" {...reveal}><div className="section-label">MediSync AI engines</div><h2>Intelligence that assists.<br/>People who decide.</h2><p>Five purpose-built AI capabilities keep sensitive actions under human review.</p></motion.div><div className="ai-grid">{engines.map(([Icon,title,text,placeholder])=><motion.article className="ai-card" key={title} {...reveal}><div className="ai-card-head"><span><Icon/></span><small>AI Engine</small></div><h3>{title}</h3><p>{text}</p><div className="ai-input">{placeholder}<ArrowRight size={15}/></div></motion.article>)}</div></div></section>
      <section className="section section-soft" id="pricing"><div className="container"><motion.div className="section-heading centered" {...reveal}><div className="section-label">Simple annual pricing</div><h2>Everything MediSync AI offers, one clear price</h2><p>One complete plan for hospitals and college demonstrations.</p></motion.div><div className="pricing-grid single-plan"><motion.article className="price-card popular" {...reveal}><span className="popular-tag">Annual plan</span><h3>MediSync Complete</h3><p>Full platform access</p><div className="price">₹2,000<small>/ year</small></div><ul>{['Four role-based dashboards','Patient and appointment management','Medical records and billing','All five AI assistance features','Hospital analytics and demo data','Standard support'].map(item=><li key={item}><Check size={15}/>{item}</li>)}</ul><a className="btn btn-primary" href="#contact">Get started</a></motion.article></div></div></section>
      <section className="section" id="contact"><div className="container contact-grid"><motion.div {...reveal}><div className="section-label">Get in touch</div><h2>See MediSync AI in action</h2><p className="section-copy">Tell us about your hospital or college project. Our team will help you explore the right demonstration setup.</p><div className="contact-details"><span><b>Demo enquiries</b><small>hello@medisync.ai</small></span><span><b>Response time</b><small>Within 1–2 business days</small></span></div></motion.div><motion.form className="contact-form" {...reveal} onSubmit={e=>{e.preventDefault();e.currentTarget.reset();alert('Demo request received. Backend integration is the next phase.')}}><div className="form-row"><label>Hospital name<input required placeholder="North City Hospital"/></label><label>Contact person<input required placeholder="Full name"/></label></div><div className="form-row"><label>Work email<input required type="email" placeholder="you@hospital.com"/></label><label>Phone<input required type="tel" placeholder="+91 98765 43210"/></label></div><label>How can we help?<textarea required rows="4" placeholder="Tell us about your requirements..."/></label><button className="btn btn-primary btn-large" type="submit">Send enquiry <ArrowRight size={17}/></button></motion.form></div></section>
    </main>
    <Footer/>
  </>
}

function Footer() {
  return <footer><div className="container footer-grid"><div><Logo light/><p>One intelligent platform.<br/>Every hospital connected.</p></div><div><h4>Platform</h4><a href="/#features">Patient management</a><a href="/#features">Clinical workflows</a><a href="/#ai">AI solutions</a></div><div><h4>Company</h4><a href="/#about">About</a><a href="/#pricing">Pricing</a><a href="/#contact">Contact</a></div><div><h4>Legal</h4><a href="#privacy">Privacy</a><a href="#security">Security</a><a href="#terms">Terms</a></div></div><div className="container footer-bottom"><span>© 2026 MediSync AI. Demo project.</span><span className="demo-label">DEMO DATA</span></div></footer>
}

function AuthPage({ mode }) {
  const navigate = useNavigate()
  const [submitted,setSubmitted]=useState(false)
  const [error,setError]=useState('')
  const isRegister=mode==='register'
  const submitAuth = async (event) => {
    event.preventDefault()
    setError('')
    const form = new FormData(event.currentTarget)
    const payload = { email: form.get('email'), password: form.get('password') }
    if (isRegister) payload.full_name = form.get('fullName')
    try {
      const response = await fetch(`/api/auth/${isRegister ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.detail || 'Authentication failed')
      localStorage.setItem('medisync_token', data.access_token)
      localStorage.setItem('medisync_user', JSON.stringify(data.user))
      setSubmitted(true)
    } catch (requestError) {
      setError(requestError.message)
    }
  }
  return <div className="auth-page"><div className="auth-showcase"><div className="auth-copy"><span className="brand-mark"><HeartPulse/></span><h2>Healthcare operations,<br/><b>intelligently connected.</b></h2><p>A secure workspace for every patient, clinician and administrator.</p></div><div className="auth-pills"><span><ShieldCheck/> Secure access</span><span><Activity/> Real-time workflows</span><span><Bot/> AI-assisted</span></div></div><div className="auth-panel"><form className="auth-form" onSubmit={submitAuth}><div className="auth-mobile-logo"><Logo/></div><h1>{isRegister?'Create your account':'Welcome back'}</h1><p>{isRegister?'Join the MediSync demonstration platform.':'Sign in to continue to your workspace.'}</p>{isRegister&&<label>Full name<input name="fullName" required minLength="2" placeholder="Enter your full name"/></label>}<label>Email address<input name="email" required type="email" placeholder="name@hospital.com"/></label><label>Password<div className="password-field"><input name="password" required minLength="8" type="password" placeholder="Enter your password"/></div></label>{submitted&&<div className="auth-success"><Check/> Authentication successful. Token stored for this demo session.</div>}{error&&<div className="auth-success auth-error">{error}</div>}<button className="btn btn-primary btn-large auth-submit" type="submit">{isRegister?'Create account':'Log in'} <ArrowRight size={17}/></button><div className="auth-switch">{isRegister?'Already have an account?':'New to MediSync?'} <Link to={isRegister?'/login':'/register'}>{isRegister?'Log in':'Create account'}</Link></div><button type="button" className="back-link" onClick={()=>navigate('/')}>← Back to website</button></form></div></div>
}

export default function App() { return <BrowserRouter><Routes><Route path="/" element={<Home/>}/><Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/register" element={<AuthPage mode="register"/>}/></Routes></BrowserRouter> }
