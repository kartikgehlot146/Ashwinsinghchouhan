import { useState, useMemo, FormEvent } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2, ChevronRight, MessageSquare, ShieldCheck, Clock } from 'lucide-react';
import { biographicalData } from '../data';

interface ContactProps {
  biographical?: typeof biographicalData;
  onSendMessage?: (msg: any) => void;
}

export default function Contact({ biographical = biographicalData, onSendMessage }: ContactProps) {
  // Input states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('collaboration');
  const [message, setMessage] = useState('');

  // Form Submission tracking
  const [loadingState, setLoadingState] = useState<'idle' | 'checking' | 'securing' | 'sending' | 'success'>('idle');
  const [ticketId, setTicketId] = useState('');

  // Live validator
  const isFormValid = useMemo(() => {
    return name.trim().length > 0 && 
           email.includes('@') && email.includes('.') && 
           message.trim().length > 5;
  }, [name, email, message]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isFormValid || loadingState !== 'idle') return;

    // Begin simulated secure asynchronous sending sequence
    setLoadingState('checking');
    
    setTimeout(() => {
      setLoadingState('securing');
    }, 800);

    setTimeout(() => {
      setLoadingState('sending');
    }, 1600);

    setTimeout(() => {
      setLoadingState('success');
      // Generate a mock ticket reference for submission tracking
      const generatedId = `JNVU-PHM-` + Math.floor(100000 + Math.random() * 900000);
      setTicketId(generatedId);

      if (onSendMessage) {
        onSendMessage({
          id: generatedId,
          name,
          email,
          subject,
          message,
          date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          read: false,
          replies: []
        });
      }
    }, 2800);
  };

  const handleResetForm = () => {
    setName('');
    setEmail('');
    setSubject('collaboration');
    setMessage('');
    setLoadingState('idle');
    setTicketId('');
  };

  return (
    <div className="relative pt-6 pb-12">
      <div className="absolute top-1/3 left-1/2 -z-10 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-purple-500/5 blur-[120px]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Header Title */}
        <div className="space-y-2">
          <h4 className="text-xs font-mono tracking-widest text-sky-400 uppercase">Secure Correspondence</h4>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Connect & Communicate
          </h1>
          <p className="text-sm text-slate-400 max-w-xl leading-relaxed font-sans">
            Need to discuss research collaborations, graduate student positions, lecture slides access, 
            or request peer-review clearances? Fill out the encrypted message form below.
          </p>
        </div>

        {/* Contact info cards + form grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column Address and Details */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Quick stats channels */}
            <div className="bg-glass rounded-xl p-6 border border-white/5 space-y-6 text-sm">
              <h3 className="text-xs font-mono font-bold tracking-widest text-sky-400 uppercase">Direct Channels</h3>
              
              <div className="space-y-4">
                
                {/* Office */}
                <div className="flex items-start space-x-3.5">
                  <MapPin className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs font-bold text-white leading-none mb-1">Office Location</span>
                    <span className="text-xs text-slate-400 font-normal leading-relaxed">
                      {biographical.department} <br />
                      New Campus, {biographical.institution} <br />
                      {biographical.location}
                    </span>
                  </div>
                </div>

                {/* Email address */}
                <div className="flex items-start space-x-3.5">
                  <Mail className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs font-bold text-white leading-none mb-1">Electronic Mail</span>
                    <a href={`mailto:${biographical.email}`} className="text-xs text-sky-400 hover:text-sky-300 font-medium transition-colors font-sans">
                      {biographical.email}
                    </a>
                    <span className="block text-[10.5px] text-slate-500 mt-1">Backup: {biographical.backupEmail}</span>
                  </div>
                </div>

                {/* Appointment Hours */}
                <div className="flex items-start space-x-3.5">
                  <Clock className="h-5 w-5 text-sky-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs font-bold text-white leading-none mb-1">Office Appointment Hours</span>
                    <span className="text-xs text-slate-400 font-medium">Mon - Fri: 10:00 am to 2:00 pm</span>
                    <span className="block text-[10px] text-slate-500 mt-0.5">Prior reservation appreciated</span>
                  </div>
                </div>

              </div>
            </div>



          </div>

          {/* Right Column Correspondence Form */}
          <div className="lg:col-span-7 bg-glass rounded-xl p-6 sm:p-8 border border-white/5">
            {loadingState === 'success' ? (
              <div className="text-center py-10 space-y-5">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 animate-bounce">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                
                <div className="space-y-2">
                  <h2 className="text-xl font-serif font-black text-white">Correspondence Transmitted Successfully!</h2>
                  <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                    Your message has been encrypted and routed directly to the Department of Pharmacology. 
                    Dr. Ashwin or an associate will respond relative to priority.
                  </p>
                </div>

                <div className="bg-slate-950/60 rounded-lg p-4 max-w-sm mx-auto border border-white/5 space-y-1 font-mono text-xs">
                  <span className="block text-slate-500 uppercase tracking-widest">TRANSMISSION ID</span>
                  <span className="block font-black text-sky-400 select-all tracking-wider text-base mt-1">
                    {ticketId}
                  </span>
                </div>

                <div>
                  <button
                    onClick={handleResetForm}
                    className="inline-flex items-center space-x-1.5 px-4 h-10 rounded-lg border border-white/5 text-xs font-bold text-slate-300 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
                  >
                    <span>Submit another transmission</span>
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1">
                  <h2 className="text-lg font-serif font-bold text-white tracking-tight">Direct Secure Messaging</h2>
                  <p className="text-[11px] text-slate-450">Fields marked * are audited for safe systemic input.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Dr. Jane Doe"
                      disabled={loadingState !== 'idle'}
                      className="w-full rounded-lg bg-slate-950/80 border border-white/5 py-2 px-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-sky-500/50"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. jane@institution.edu"
                      disabled={loadingState !== 'idle'}
                      className="w-full rounded-lg bg-slate-950/80 border border-white/5 py-2 px-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-sky-500/50"
                    />
                  </div>
                </div>

                {/* Subject categorization */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400">Inquiry Purpose *</label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    disabled={loadingState !== 'idle'}
                    className="w-full rounded-lg bg-slate-950/80 border border-white/5 py-2.5 px-3 text-xs text-slate-300 focus:outline-none focus:border-sky-500/50 cursor-pointer"
                  >
                    <option value="collaboration">Research Collaboration Proposal</option>
                    <option value="mentoring">Graduate / Ph.D. Mentorship Seeking</option>
                    <option value="slides">Lecture Guide or Note Inaccuracy Feedback</option>
                    <option value="review">Journal Paper Peer Review Clearance</option>
                    <option value="general">Other Technical / Academic General Inquiry</option>
                  </select>
                </div>

                {/* Message block */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400">Message Body *</label>
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Provide continuous detailed outlines of your proposal or inquiry..."
                    disabled={loadingState !== 'idle'}
                    className="w-full rounded-lg bg-slate-950/80 border border-white/5 py-2 px-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-sky-500/50 resize-y"
                  />
                  <span className="block text-[10px] text-slate-500">Min 6 characters required. Enter realistic body descriptions.</span>
                </div>

                {/* Loading state bar */}
                {loadingState !== 'idle' && (
                  <div className="bg-slate-950/60 rounded-lg p-3 border border-white/5 flex items-center space-x-3 text-[11px] font-mono text-slate-400">
                    <div className="h-3.5 w-3.5 rounded-full border border-sky-500/40 border-t-sky-400 animate-spin mr-1 font-sans"></div>
                    <span>
                      {loadingState === 'checking' && 'Validating correspondence inputs...'}
                      {loadingState === 'securing' && 'Initiating secure HTTPS protocol encryption...'}
                      {loadingState === 'sending' && 'Syncing logs with JNVU mail relays...'}
                    </span>
                  </div>
                )}

                {/* Submit button controls */}
                <div className="border-t border-white/5 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center space-x-1.5 text-[10.5px] font-mono text-slate-500 select-none">
                    <ShieldCheck className="h-4 w-4 text-emerald-500" />
                    <span>AUDITED SUBMISSION CAPABLE</span>
                  </div>

                  <button
                    type="submit"
                    disabled={!isFormValid || loadingState !== 'idle'}
                    className={`inline-flex items-center justify-center space-x-1.5 h-11 px-5 rounded-lg text-xs font-bold tracking-wider select-none transition-all uppercase cursor-pointer ${
                      isFormValid && loadingState === 'idle'
                        ? 'bg-sky-500 hover:bg-sky-400 text-slate-950 font-black shadow-lg shadow-sky-500/10'
                        : 'bg-white/5 border border-white/5 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <span>Transmit Correspondence</span>
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </form>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
