import React, { useState, useEffect } from 'react';
import { 
  Phone, Mail, MapPin, Clock, Calendar, CheckCircle2, Star, 
  ShieldCheck, Stethoscope, Award, Smile, ChevronRight, 
  Menu, X, MessageSquare, ArrowRight, User, Heart, Sparkles,
  AlertCircle, ChevronDown, Check, ExternalLink, LogIn, LogOut
} from 'lucide-react';
import { auth, db, googleProvider, testConnection } from './firebase';
import { signInWithPopup, signOut, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { collection, addDoc, getDocs, query, where } from 'firebase/firestore';
import Dental3DViewer from './components/Dental3DViewer';
import GeminiChatbot from './components/GeminiChatbot';

interface Service {
  id: string;
  title: string;
  description: string;
  fullDetails: string;
  image: string;
  icon: string;
  priceRange: string;
  duration: string;
}

interface Doctor {
  id: string;
  name: string;
  role: string;
  qualifications: string;
  experience: string;
  specialty: string;
  image: string;
}

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  date: string;
  author: string;
  readTime: string;
}

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedBlog, setSelectedBlog] = useState<BlogPost | null>(null);
  const [bookingService, setBookingService] = useState('');
  const [bookingDoctor, setBookingDoctor] = useState('');

  // Firebase Auth State
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userAppointments, setUserAppointments] = useState<any[]>([]);

  useEffect(() => {
    testConnection();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user) {
        fetchUserAppointments(user.uid);
      } else {
        setUserAppointments([]);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request') {
        // User closed popup; ignore silently
        return;
      }
      console.error('Sign-in error:', err);
      alert('Failed to sign in with Google. Please ensure popups are enabled.');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (err: any) {
      console.error('Sign-out error:', err);
    }
  };

  const fetchUserAppointments = async (uid: string) => {
    try {
      const q = query(collection(db, 'appointments'), where('userId', '==', uid));
      const querySnapshot = await getDocs(q);
      const appts: any[] = [];
      querySnapshot.forEach((doc) => {
        appts.push({ id: doc.id, ...doc.data() });
      });
      setUserAppointments(appts);
    } catch (err) {
      console.error('Error fetching user appointments:', err);
    }
  };
  
  // Form State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    service: '',
    doctor: '',
    date: '',
    time: '',
    message: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [successModal, setSuccessModal] = useState<{ show: boolean; appointment: any }>({
    show: false,
    appointment: null
  });
  const [errorMessage, setErrorMessage] = useState('');

  const services: Service[] = [
    {
      id: 'general-dentistry',
      title: 'General Dentistry',
      description: 'Comprehensive oral examinations, professional cleanings, fillings, and preventive care for the whole family.',
      fullDetails: 'Our general dentistry services focus on preventive care and early detection of dental issues. Using advanced digital diagnostics and painless cleaning techniques, we ensure your teeth and gums remain exceptionally healthy. Recommended bi-annual checkups help prevent cavities, gum disease, and expensive treatments down the road.',
      image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=800',
      icon: 'Stethoscope',
      priceRange: '$80 - $200',
      duration: '45 - 60 mins'
    },
    {
      id: 'teeth-whitening',
      title: 'Teeth Whitening',
      description: 'Advanced professional in-office and take-home whitening treatments to brighten your smile up to 8 shades.',
      fullDetails: 'Transform your smile with our cutting-edge laser teeth whitening technology. Safe for enamel and highly effective, our clinical whitening treatment removes stubborn coffee, tea, and aging stains in just one 60-minute session, giving you a dazzling, confident smile.',
      image: 'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&q=80&w=800',
      icon: 'Sparkles',
      priceRange: '$250 - $550',
      duration: '60 mins'
    },
    {
      id: 'dental-implants',
      title: 'Dental Implants',
      description: 'Permanent, natural-looking titanium tooth replacements that restore full chewing function and aesthetics.',
      fullDetails: 'Dental implants are the gold standard for replacing missing teeth. Our board-certified implantologists use 3D guided computer surgery for pinpoint precision, minimal discomfort, and lifelong durability. They look, feel, and function just like your natural teeth.',
      image: 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&q=80&w=800',
      icon: 'ShieldCheck',
      priceRange: '$1,500 - $3,500 per tooth',
      duration: '2 - 3 visits'
    },
    {
      id: 'dental-braces',
      title: 'Dental Braces',
      description: 'Traditional metal and aesthetic ceramic braces expertly engineered to correct misaligned teeth and bite issues.',
      fullDetails: 'Achieve a perfectly aligned smile with our customized orthodontic braces. Suitable for teenagers and adults, we offer both durable traditional metal brackets and tooth-colored ceramic brackets that blend seamlessly with your natural teeth.',
      image: 'https://images.unsplash.com/photo-1606811841689-23dfddce6395?auto=format&fit=crop&q=80&w=800',
      icon: 'Smile',
      priceRange: '$3,000 - $5,500',
      duration: '12 - 24 months'
    },
    {
      id: 'clear-aligners',
      title: 'Clear Aligners',
      description: 'Virtually invisible, removable custom aligners that straighten your teeth discreetly without metal wires.',
      fullDetails: 'Experience the modern way to straighten teeth without wires or brackets. Clear aligners are comfortable, removable for eating and brushing, and custom-fabricated using 3D digital impressions to gently guide your teeth into ideal alignment.',
      image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=800',
      icon: 'Sparkles',
      priceRange: '$3,500 - $6,000',
      duration: '6 - 18 months'
    },
    {
      id: 'wisdom-tooth',
      title: 'Wisdom Tooth Removal',
      description: 'Gentle, pain-free surgical extraction of impacted or troublesome wisdom teeth with rapid recovery protocols.',
      fullDetails: 'Wisdom teeth often cause crowding, pain, and infection. Our experienced oral surgeons perform gentle extractions utilizing advanced sedation options to guarantee an entirely painless procedure and a smooth, quick recovery.',
      image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&q=80&w=800',
      icon: 'ShieldCheck',
      priceRange: '$250 - $600 per tooth',
      duration: '45 mins'
    },
    {
      id: 'root-canal',
      title: 'Root Canal Treatment',
      description: 'Painless, single-visit microscopic root canal therapy designed to save severely decayed or infected teeth.',
      fullDetails: 'Don’t fear the root canal! With modern rotary endodontics and local anesthetics, our root canal therapy is as comfortable as getting a standard filling. We eliminate infection, preserve your natural tooth structure, and relieve pain instantly.',
      image: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&q=80&w=800',
      icon: 'Stethoscope',
      priceRange: '$700 - $1,200',
      duration: '60 - 90 mins'
    },
    {
      id: 'cosmetic-dentistry',
      title: 'Cosmetic Dentistry',
      description: 'Transformative porcelain veneers, gum contouring, and complete smile makeovers tailored to perfection.',
      fullDetails: 'Redefine your aesthetic with our bespoke cosmetic dental procedures. Whether you desire porcelain veneers, dental bonding, or a full Hollywood smile makeover, our master ceramists and cosmetic dentists craft stunning, natural results.',
      image: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=800',
      icon: 'Smile',
      priceRange: '$500 - $2,500 per procedure',
      duration: '1 - 3 visits'
    }
  ];

  const doctors: Doctor[] = [
    {
      id: 'dr-sarah',
      name: 'Dr. Sarah Jenkins',
      role: 'Chief Orthodontist & Founder',
      qualifications: 'DDS, MSD - Harvard University',
      experience: '16+ Years Experience',
      specialty: 'Invisalign Elite Provider & Braces',
      image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=600'
    },
    {
      id: 'dr-michael',
      name: 'Dr. Michael Chen',
      role: 'Lead Implantologist & Oral Surgeon',
      qualifications: 'DMD, Board Certified Oral Surgeon',
      experience: '14+ Years Experience',
      specialty: 'Dental Implants & Wisdom Tooth Surgery',
      image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=600'
    },
    {
      id: 'dr-emily',
      name: 'Dr. Emily Rodriguez',
      role: 'Cosmetic & Restorative Specialist',
      qualifications: 'DDS - Columbia University',
      experience: '12+ Years Experience',
      specialty: 'Porcelain Veneers & Smile Makeovers',
      image: 'https://images.unsplash.com/photo-1594824813571-555e940f82df?auto=format&fit=crop&q=80&w=600'
    },
    {
      id: 'dr-david',
      name: 'Dr. David Vance',
      role: 'Endodontist & Family Care Lead',
      qualifications: 'DDS, MS in Endodontics',
      experience: '10+ Years Experience',
      specialty: 'Painless Root Canals & Preventive Care',
      image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=600'
    }
  ];

  const testimonials = [
    {
      name: 'Jessica Taylor',
      role: 'Marketing Executive',
      comment: 'AuraSmile completely changed my perspective on going to the dentist. The clinic is ultra-modern and pristine, and Dr. Sarah Jenkins made my aligner journey completely painless. I get compliments on my smile every single day!',
      rating: 5,
      treatment: 'Clear Aligners'
    },
    {
      name: 'Robert Sterling',
      role: 'Software Architect',
      comment: 'I had severe dental anxiety before visiting Dr. Michael Chen for dental implants. Their sedation dentistry and calming atmosphere put me completely at ease. The procedure was flawless and recovery was remarkably fast.',
      rating: 5,
      treatment: 'Dental Implants'
    },
    {
      name: 'Amanda Morales',
      role: 'Interior Designer',
      comment: 'The laser teeth whitening and cosmetic veneers done by Dr. Emily Rodriguez exceeded all my expectations. Staff is extremely professional, polite, and punctual. Best dental experience in California!',
      rating: 5,
      treatment: 'Cosmetic Dentistry'
    }
  ];

  const blogPosts: BlogPost[] = [
    {
      id: 'blog-1',
      title: '5 Essential Daily Habits for Cavity-Free Teeth',
      excerpt: 'Discover simple daily routines that protect your enamel and keep cavities at bay.',
      content: 'Maintaining a radiant, cavity-free smile requires more than just brushing twice a day. In this article, our leading dental experts share five essential daily habits: using fluoride toothpaste, flossing correctly before bedtime, drinking plenty of water after meals, replacing your toothbrush every 3 months, and limiting sugary acidic drinks. Small consistent habits lead to a lifetime of healthy teeth and gums.',
      image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=800',
      date: 'Dec 2, 2026',
      author: 'Dr. Sarah Jenkins',
      readTime: '4 min read'
    },
    {
      id: 'blog-2',
      title: 'The Truth About Teeth Whitening: What Works Safely?',
      excerpt: 'Cut through the myths and learn professional methods to brighten your smile safely.',
      content: 'With countless over-the-counter whitening kits and internet DIY hacks available, it is easy to damage your enamel. Professional in-office whitening uses controlled concentrations of bleaching agents combined with protective barriers for your gums. Learn why consulting a dentist before whitening ensures both a dazzling result and long-term tooth health.',
      image: 'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&q=80&w=800',
      date: 'Nov 28, 2026',
      author: 'Dr. Emily Rodriguez',
      readTime: '5 min read'
    },
    {
      id: 'blog-3',
      title: 'How Gum Health Directly Impacts Your Overall Wellness',
      excerpt: 'Explore the scientific link between periodontal health and cardiovascular well-being.',
      content: 'Your mouth is the gateway to your body. Gum disease (periodontitis) doesn\'t just stay in your gums; bacteria can enter the bloodstream and contribute to systemic inflammation, heart conditions, and diabetes complications. Regular professional cleanings and gentle flossing are your best defense against systemic health issues.',
      image: 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&q=80&w=800',
      date: 'Nov 20, 2026',
      author: 'Dr. Michael Chen',
      readTime: '6 min read'
    }
  ];

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | any>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage('');

    try {
      const appointmentPayload = {
        ...formData,
        userId: currentUser ? currentUser.uid : 'anonymous',
      };

      // Save to Firestore if configured
      let savedAppointment: any = null;
      try {
        const docRef = await addDoc(collection(db, 'appointments'), {
          ...appointmentPayload,
          createdAt: new Date().toISOString(),
          status: 'Confirmed'
        });
        savedAppointment = { id: docRef.id, ...appointmentPayload };
        if (currentUser) {
          fetchUserAppointments(currentUser.uid);
        }
      } catch (fbErr) {
        console.warn('Firestore fallback to backend API:', fbErr);
      }

      // Also call backend API
      const res = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appointmentPayload)
      });
      const data = await res.json();

      if (data.success || savedAppointment) {
        const finalAppt = savedAppointment || data.appointment;
        setSuccessModal({ show: true, appointment: finalAppt });
        setFormData({
          firstName: '',
          lastName: '',
          phone: '',
          email: '',
          service: '',
          doctor: '',
          date: '',
          time: '',
          message: ''
        });
      } else {
        setErrorMessage(data.error || 'Failed to book appointment. Please try again.');
      }
    } catch (err: any) {
      setErrorMessage('Network error connecting to booking server. Please call us directly.');
    } finally {
      setSubmitting(false);
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 selection:bg-sky-500 selection:text-white">
      
      {/* Top Bar */}
      <div className="bg-slate-900 text-slate-200 text-xs md:text-sm py-2.5 px-4 lg:px-12 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <div className="flex items-center gap-6">
            <a href="tel:+18005552872" className="flex items-center gap-2 hover:text-sky-400 transition-colors">
              <Phone className="w-3.5 h-3.5 text-sky-400" />
              <span>+1 (800) 555-AURA (2872)</span>
            </a>
            <div className="hidden md:flex items-center gap-2 text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-teal-400" />
              <span>742 Evergreen Terrace, Suite 400, Beverly Hills, CA</span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-slate-300">
              <Clock className="w-3.5 h-3.5 text-teal-400" />
              <span>Mon - Sat: 8:00 AM - 8:00 PM</span>
            </div>
            {currentUser ? (
              <div className="flex items-center gap-3">
                <span className="text-sky-300 font-medium">Hi, {currentUser.displayName || currentUser.email}</span>
                <button 
                  onClick={handleSignOut}
                  className="flex items-center gap-1 bg-slate-800 text-slate-300 hover:text-white px-3 py-1 rounded-lg text-xs font-semibold transition-colors"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <button 
                onClick={handleGoogleSignIn}
                className="flex items-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white px-3 py-1 rounded-lg text-xs font-semibold transition-colors shadow-sm"
              >
                <LogIn className="w-3 h-3" />
                <span>Google Sign In</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-100 transition-all">
        <div className="max-w-7xl mx-auto px-4 lg:px-12 h-20 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => scrollToSection('home')}>
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-sky-600 to-teal-500 flex items-center justify-center text-white shadow-lg shadow-sky-500/20">
              <Smile className="w-6 h-6" />
            </div>
            <div>
              <span className="text-2xl font-bold font-['Outfit'] tracking-tight bg-gradient-to-r from-sky-700 to-teal-700 bg-clip-text text-transparent">
                AuraSmile
              </span>
              <span className="block text-[10px] tracking-widest font-semibold uppercase text-slate-400">
                Advanced Dental Care
              </span>
            </div>
          </div>

          {/* Desktop Menu */}
          <nav className="hidden lg:flex items-center gap-8 font-medium text-slate-600">
            <button onClick={() => scrollToSection('home')} className="hover:text-sky-600 transition-colors">Home</button>
            <button onClick={() => scrollToSection('3d-viewer')} className="hover:text-sky-600 transition-colors">3D Anatomy</button>
            <button onClick={() => scrollToSection('about')} className="hover:text-sky-600 transition-colors">About Us</button>
            <button onClick={() => scrollToSection('services')} className="hover:text-sky-600 transition-colors">Services</button>
            <button onClick={() => scrollToSection('doctors')} className="hover:text-sky-600 transition-colors">Our Doctors</button>
            <button onClick={() => scrollToSection('testimonials')} className="hover:text-sky-600 transition-colors">Testimonials</button>
            <button onClick={() => scrollToSection('blog')} className="hover:text-sky-600 transition-colors">Blog</button>
            <button onClick={() => scrollToSection('contact')} className="hover:text-sky-600 transition-colors">Contact</button>
          </nav>

          {/* Header Action Buttons */}
          <div className="hidden sm:flex items-center gap-4">
            <a 
              href="tel:+18005552872"
              className="flex items-center gap-2 text-sky-700 bg-sky-50 px-4 py-2.5 rounded-full font-semibold hover:bg-sky-100 transition-all border border-sky-100"
            >
              <Phone className="w-4 h-4 text-sky-600" />
              <span>Call Now</span>
            </a>
            <button 
              onClick={() => scrollToSection('booking')}
              className="bg-gradient-to-r from-sky-600 to-teal-600 text-white px-6 py-2.5 rounded-full font-semibold shadow-lg shadow-sky-600/25 hover:shadow-xl hover:from-sky-700 hover:to-teal-700 transition-all transform hover:-translate-y-0.5"
            >
              Book Appointment
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-700 hover:text-sky-600 transition-colors"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-6 py-6 space-y-4 shadow-xl animate-fadeIn">
            <button onClick={() => scrollToSection('home')} className="block w-full text-left font-medium text-slate-700 py-2 hover:text-sky-600">Home</button>
            <button onClick={() => scrollToSection('3d-viewer')} className="block w-full text-left font-medium text-slate-700 py-2 hover:text-sky-600">3D Anatomy</button>
            <button onClick={() => scrollToSection('about')} className="block w-full text-left font-medium text-slate-700 py-2 hover:text-sky-600">About Us</button>
            <button onClick={() => scrollToSection('services')} className="block w-full text-left font-medium text-slate-700 py-2 hover:text-sky-600">Services</button>
            <button onClick={() => scrollToSection('doctors')} className="block w-full text-left font-medium text-slate-700 py-2 hover:text-sky-600">Our Doctors</button>
            <button onClick={() => scrollToSection('testimonials')} className="block w-full text-left font-medium text-slate-700 py-2 hover:text-sky-600">Testimonials</button>
            <button onClick={() => scrollToSection('blog')} className="block w-full text-left font-medium text-slate-700 py-2 hover:text-sky-600">Blog</button>
            <button onClick={() => scrollToSection('contact')} className="block w-full text-left font-medium text-slate-700 py-2 hover:text-sky-600">Contact</button>
            <div className="pt-4 border-t border-slate-100 flex flex-col gap-3">
              <a 
                href="tel:+18005552872"
                className="flex items-center justify-center gap-2 text-sky-700 bg-sky-50 py-3 rounded-xl font-semibold border border-sky-100"
              >
                <Phone className="w-4 h-4 text-sky-600" />
                <span>Call +1 (800) 555-2872</span>
              </a>
              <button 
                onClick={() => scrollToSection('booking')}
                className="w-full bg-gradient-to-r from-sky-600 to-teal-600 text-white py-3 rounded-xl font-semibold shadow-md shadow-sky-600/20 text-center"
              >
                Book Appointment
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="home" className="relative pt-12 pb-24 lg:pt-20 lg:pb-32 overflow-hidden bg-gradient-to-b from-sky-50/70 via-white to-slate-50">
        <div className="absolute top-0 right-0 -z-10 w-96 h-96 bg-sky-200/40 rounded-full blur-3xl transform translate-x-1/3 -translate-y-1/4"></div>
        <div className="absolute bottom-0 left-0 -z-10 w-96 h-96 bg-teal-200/30 rounded-full blur-3xl transform -translate-x-1/3 translate-y-1/4"></div>

        <div className="max-w-7xl mx-auto px-4 lg:px-12 grid lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-sky-100/80 text-sky-800 px-4 py-2 rounded-full text-xs md:text-sm font-semibold tracking-wide border border-sky-200/60 shadow-xs">
              <Sparkles className="w-4 h-4 text-sky-600" />
              <span>Welcome to the Future of Painless Dentistry</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold font-['Outfit'] text-slate-900 tracking-tight leading-[1.15]">
              Your Smile Deserves <span className="bg-gradient-to-r from-sky-600 to-teal-600 bg-clip-text text-transparent">Exceptional Care.</span>
            </h1>

            <p className="text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
              Experience modern, comfortable dental treatments delivered by world-class specialists using state-of-the-art 3D technology in a luxurious, anxiety-free setting.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
              <button 
                onClick={() => scrollToSection('booking')}
                className="w-full sm:w-auto bg-gradient-to-r from-sky-600 to-teal-600 text-white px-8 py-4 rounded-xl font-bold shadow-xl shadow-sky-600/25 hover:shadow-2xl hover:from-sky-700 hover:to-teal-700 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-3 text-base"
              >
                <span>Book an Appointment</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <button 
                onClick={() => scrollToSection('3d-viewer')}
                className="w-full sm:w-auto bg-white text-slate-700 border-2 border-slate-200 px-8 py-4 rounded-xl font-bold hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center justify-center gap-2 text-base shadow-sm"
              >
                <span>Explore 3D Anatomy</span>
              </button>
            </div>

            {/* Trust Metrics */}
            <div className="pt-8 border-t border-slate-200/80 grid grid-cols-3 gap-4 text-center lg:text-left">
              <div>
                <div className="text-2xl lg:text-3xl font-extrabold font-['Outfit'] text-slate-900">12,000+</div>
                <div className="text-xs sm:text-sm text-slate-500 font-medium">Happy Patients</div>
              </div>
              <div>
                <div className="text-2xl lg:text-3xl font-extrabold font-['Outfit'] text-slate-900">15+ Years</div>
                <div className="text-xs sm:text-sm text-slate-500 font-medium">Clinical Excellence</div>
              </div>
              <div>
                <div className="text-2xl lg:text-3xl font-extrabold font-['Outfit'] text-slate-900 flex items-center justify-center lg:justify-start gap-1">
                  <span>4.9</span>
                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                </div>
                <div className="text-xs sm:text-sm text-slate-500 font-medium">Over 2,500+ Reviews</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div className="absolute -inset-4 bg-gradient-to-r from-sky-500 to-teal-500 rounded-3xl blur-2xl opacity-20 animate-pulse-slow"></div>
              
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-white">
                <img 
                  src="https://images.unsplash.com/photo-1629909615184-74f495363b67?auto=format&fit=crop&q=80&w=800" 
                  alt="Modern Dental Clinic Interior" 
                  className="w-full h-[450px] object-cover hover:scale-105 transition-transform duration-700"
                />
                
                <div className="absolute bottom-6 left-6 right-6 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-lg border border-white/40 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-teal-500 text-white flex items-center justify-center shrink-0 shadow-md">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">100% Pain-Free Guarantee</h4>
                    <p className="text-xs text-slate-600">Advanced computerized local anesthesia & gentle care.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 3D Interactive Dental Anatomy Section */}
      <section id="3d-viewer" className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 lg:px-12">
          
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-sky-600 font-bold uppercase tracking-wider text-xs bg-sky-50 px-3.5 py-1.5 rounded-full">
              Advanced Visualization
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold font-['Outfit'] text-slate-900 mt-3">
              Interactive 3D Dental Anatomy & Implants
            </h2>
            <p className="text-slate-600 mt-4 text-base">
              Inspect virtual tooth anatomy, explore exploded implant layers, and test out ceramic, gold, or titanium crown finishes in real-time 3D.
            </p>
          </div>

          <Dental3DViewer />

        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-slate-50 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 lg:px-12">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-sky-600 font-bold uppercase tracking-wider text-xs bg-sky-50 px-3.5 py-1.5 rounded-full">
              Why AuraSmile
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold font-['Outfit'] text-slate-900 mt-3">
              The Gold Standard in Dental Health
            </h2>
            <p className="text-slate-600 mt-4 text-base sm:text-lg">
              We combine clinical expertise with state-of-the-art technology to ensure every visit is comfortable, efficient, and transformative.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            
            <div className="bg-white p-8 rounded-2xl border border-slate-100 hover:border-sky-200 hover:shadow-xl transition-all group">
              <div className="w-14 h-14 bg-sky-100 rounded-2xl flex items-center justify-center text-sky-600 mb-6 group-hover:bg-sky-600 group-hover:text-white transition-all shadow-sm">
                <Award className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold font-['Outfit'] text-slate-900 mb-3">Experienced Professionals</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Our board-certified dentists bring over 15 years of specialized expertise from top Ivy League medical institutions.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-slate-100 hover:border-teal-200 hover:shadow-xl transition-all group">
              <div className="w-14 h-14 bg-teal-100 rounded-2xl flex items-center justify-center text-teal-600 mb-6 group-hover:bg-teal-600 group-hover:text-white transition-all shadow-sm">
                <Sparkles className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold font-['Outfit'] text-slate-900 mb-3">Advanced Technology</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Equipped with 3D CBCT imaging, laser dentistry, and digital smile design for pinpoint accuracy and faster healing.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-slate-100 hover:border-sky-200 hover:shadow-xl transition-all group">
              <div className="w-14 h-14 bg-sky-100 rounded-2xl flex items-center justify-center text-sky-600 mb-6 group-hover:bg-sky-600 group-hover:text-white transition-all shadow-sm">
                <Heart className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold font-['Outfit'] text-slate-900 mb-3">Patient-Friendly Care</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Specialized calming protocols and sedation options tailored specifically for patients with dental anxiety.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-slate-100 hover:border-teal-200 hover:shadow-xl transition-all group">
              <div className="w-14 h-14 bg-teal-100 rounded-2xl flex items-center justify-center text-teal-600 mb-6 group-hover:bg-teal-600 group-hover:text-white transition-all shadow-sm">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold font-['Outfit'] text-slate-900 mb-3">Luxurious Environment</h3>
              <p className="text-slate-600 text-sm leading-relaxed">
                Relax in our spa-like lounge with soothing aromatherapy, noise-canceling headphones, and entertainment screens.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* About Our Clinic */}
      <section id="about" className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 lg:px-12 grid lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-6 relative">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-8">
                <img 
                  src="https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&q=80&w=800" 
                  alt="Dental Consultation" 
                  className="rounded-2xl shadow-xl w-full h-80 object-cover"
                />
              </div>
              <div className="col-span-4 pt-10">
                <img 
                  src="https://images.unsplash.com/photo-1606811841689-23dfddce6395?auto=format&fit=crop&q=80&w=600" 
                  alt="Dental Care Equipment" 
                  className="rounded-2xl shadow-xl w-full h-64 object-cover"
                />
              </div>
            </div>
            
            <div className="absolute -bottom-6 -right-6 bg-gradient-to-br from-sky-600 to-teal-600 text-white p-6 rounded-2xl shadow-2xl hidden sm:block">
              <div className="text-3xl font-extrabold font-['Outfit']">15+ Years</div>
              <div className="text-sm text-sky-100">Trusted Dental Care</div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-6">
            <span className="text-teal-600 font-bold uppercase tracking-wider text-xs bg-teal-50 px-3.5 py-1.5 rounded-full">
              About AuraSmile
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold font-['Outfit'] text-slate-900 leading-tight">
              Redefining Patient Comfort and Dental Perfection
            </h2>
            <p className="text-slate-600 leading-relaxed text-base">
              Founded with a singular vision to transform the dental experience, AuraSmile Advanced Dental Care brings together elite clinical specialists, ultra-modern equipment, and a deeply compassionate approach to oral health.
            </p>
            <p className="text-slate-600 leading-relaxed text-base">
              Whether you are visiting for routine preventive cleaning, a complete smile makeover, or complex dental implant surgery, we treat every patient like family with absolute transparency, gentle care, and uncompromised hygiene standards.
            </p>

            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4" />
                </div>
                <span className="font-semibold text-slate-800 text-sm">Sterilization Protocol ISO-9001</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4" />
                </div>
                <span className="font-semibold text-slate-800 text-sm">Pain-Free Laser Technology</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4" />
                </div>
                <span className="font-semibold text-slate-800 text-sm">Transparent Upfront Pricing</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4" />
                </div>
                <span className="font-semibold text-slate-800 text-sm">Flexible Payment & Insurance</span>
              </div>
            </div>

            <div className="pt-4">
              <button 
                onClick={() => scrollToSection('doctors')}
                className="inline-flex items-center gap-2 font-bold text-sky-600 hover:text-sky-700 transition-colors"
              >
                <span>Meet our expert clinical team</span>
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* Our Dental Services */}
      <section id="services" className="py-20 bg-slate-50 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 lg:px-12">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
            <div>
              <span className="text-sky-600 font-bold uppercase tracking-wider text-xs bg-sky-50 px-3.5 py-1.5 rounded-full">
                Comprehensive Care
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold font-['Outfit'] text-slate-900 mt-3">
                Our Specialized Dental Services
              </h2>
            </div>
            <p className="text-slate-600 max-w-md mt-4 md:mt-0 text-sm sm:text-base">
              From routine maintenance to advanced cosmetic and restorative surgeries, we provide complete solutions under one roof.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((service) => (
              <div 
                key={service.id}
                className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-md hover:shadow-2xl hover:border-sky-300 transition-all duration-300 flex flex-col group cursor-pointer"
                onClick={() => setSelectedService(service)}
              >
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={service.image} 
                    alt={service.title} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-sky-700 shadow-sm">
                    {service.priceRange}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-xl font-bold font-['Outfit'] text-slate-900 group-hover:text-sky-600 transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-slate-600 text-sm mt-2 line-clamp-2 leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  <div className="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-teal-600 bg-teal-50 px-2.5 py-1 rounded-md">
                      {service.duration}
                    </span>
                    <button 
                      className="text-sky-600 font-semibold text-sm flex items-center gap-1 group-hover:translate-x-1 transition-transform"
                    >
                      <span>Learn More</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Service Detail Modal */}
      {selectedService && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl animate-fadeIn">
            <div className="relative h-64">
              <img 
                src={selectedService.image} 
                alt={selectedService.title} 
                className="w-full h-full object-cover"
              />
              <button 
                onClick={() => setSelectedService(null)}
                className="absolute top-4 right-4 w-10 h-10 bg-slate-900/60 text-white rounded-full flex items-center justify-center hover:bg-slate-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-4 left-6 bg-white/95 backdrop-blur-md px-4 py-2 rounded-xl font-bold text-slate-900 shadow-lg">
                {selectedService.title}
              </div>
            </div>

            <div className="p-8 space-y-6">
              <div className="flex flex-wrap gap-4 items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Estimated Fee</span>
                  <span className="text-lg font-bold text-sky-600">{selectedService.priceRange}</span>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Procedure Duration</span>
                  <span className="text-lg font-bold text-teal-600">{selectedService.duration}</span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 text-lg mb-2">About This Treatment</h4>
                <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                  {selectedService.fullDetails}
                </p>
              </div>

              <div className="pt-4 flex gap-4">
                <button 
                  onClick={() => {
                    setBookingService(selectedService.title);
                    setFormData(prev => ({ ...prev, service: selectedService.title }));
                    setSelectedService(null);
                    scrollToSection('booking');
                  }}
                  className="flex-1 bg-gradient-to-r from-sky-600 to-teal-600 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-sky-600/20 hover:shadow-xl transition-all text-center cursor-pointer"
                >
                  Book This Service
                </button>
                <button 
                  onClick={() => setSelectedService(null)}
                  className="px-6 py-3.5 border border-slate-200 rounded-xl font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Blog Detail Modal */}
      {selectedBlog && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl animate-fadeIn max-h-[90vh] overflow-y-auto">
            <div className="relative h-64">
              <img 
                src={selectedBlog.image} 
                alt={selectedBlog.title} 
                className="w-full h-full object-cover"
              />
              <button 
                onClick={() => setSelectedBlog(null)}
                className="absolute top-4 right-4 w-10 h-10 bg-slate-900/60 text-white rounded-full flex items-center justify-center hover:bg-slate-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-4 left-6 bg-white/95 backdrop-blur-md px-4 py-2 rounded-xl font-bold text-slate-900 shadow-lg text-sm sm:text-base">
                {selectedBlog.title}
              </div>
            </div>

            <div className="p-8 space-y-6">
              <div className="flex flex-wrap gap-4 items-center justify-between border-b border-slate-100 pb-4 text-xs sm:text-sm text-slate-500 font-medium">
                <div>By <strong className="text-slate-800">{selectedBlog.author}</strong></div>
                <div>{selectedBlog.date} • {selectedBlog.readTime}</div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 text-lg mb-3">Oral Hygiene Insights</h4>
                <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                  {selectedBlog.content}
                </p>
              </div>

              <div className="pt-4 flex gap-4">
                <button 
                  onClick={() => setSelectedBlog(null)}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white py-3.5 rounded-xl font-bold transition-colors text-center cursor-pointer"
                >
                  Close Article
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Meet Our Doctors */}
      <section id="doctors" className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 lg:px-12">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-teal-600 font-bold uppercase tracking-wider text-xs bg-teal-50 px-3.5 py-1.5 rounded-full">
              Expert Specialists
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold font-['Outfit'] text-slate-900 mt-3">
              Meet Our Dental Specialists
            </h2>
            <p className="text-slate-600 mt-4 text-base">
              Dedicated professionals committed to delivering compassionate care and world-class clinical results.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {doctors.map((doctor) => (
              <div 
                key={doctor.id}
                className="bg-slate-50 rounded-2xl overflow-hidden border border-slate-200/80 shadow-md hover:shadow-xl transition-all group flex flex-col"
              >
                <div className="relative h-72 overflow-hidden bg-sky-100">
                  <img 
                    src={doctor.image} 
                    alt={doctor.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-80"></div>
                  <div className="absolute bottom-4 left-4 right-4 text-white">
                    <span className="text-xs font-semibold bg-sky-500/90 px-2.5 py-1 rounded-md">
                      {doctor.experience}
                    </span>
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="text-xl font-bold font-['Outfit'] text-slate-900">
                      {doctor.name}
                    </h3>
                    <p className="text-sky-600 font-semibold text-xs mt-0.5">{doctor.role}</p>
                    <p className="text-slate-500 text-xs mt-1 font-medium">{doctor.qualifications}</p>
                    <p className="text-slate-600 text-xs mt-3 bg-white p-2.5 rounded-lg border border-slate-100">
                      <strong className="text-slate-700">Specialty:</strong> {doctor.specialty}
                    </p>
                  </div>

                  <button 
                    onClick={() => {
                      setBookingDoctor(doctor.name);
                      setFormData(prev => ({ ...prev, doctor: doctor.name }));
                      scrollToSection('booking');
                    }}
                    className="w-full bg-white hover:bg-sky-600 hover:text-white text-slate-700 font-bold py-2.5 rounded-xl transition-all text-sm flex items-center justify-center gap-2 border border-slate-200 cursor-pointer"
                  >
                    <span>Book with {doctor.name.split(' ')[1]}</span>
                    <Calendar className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Patient Testimonials */}
      <section id="testimonials" className="py-20 bg-slate-50 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 lg:px-12">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-sky-600 font-bold uppercase tracking-wider text-xs bg-sky-50 px-3.5 py-1.5 rounded-full">
              Testimonials
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold font-['Outfit'] text-slate-900 mt-3">
              What Our Patients Say
            </h2>
            <p className="text-slate-600 mt-4 text-base">
              Real stories from patients who trusted us with their smiles.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, idx) => (
              <div key={idx} className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between relative">
                <div className="absolute top-6 right-6 text-sky-200">
                  <Star className="w-8 h-8 fill-sky-200" />
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center gap-1">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-slate-700 italic text-sm sm:text-base leading-relaxed">
                    "{t.comment}"
                  </p>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-200/60 flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 text-base">{t.name}</h4>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                  <span className="text-xs font-semibold text-sky-700 bg-sky-100 px-3 py-1 rounded-full">
                    {t.treatment}
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Dental Wellness Blog Section */}
      <section id="blog" className="py-20 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 lg:px-12">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
            <div>
              <span className="text-teal-600 font-bold uppercase tracking-wider text-xs bg-teal-50 px-3.5 py-1.5 rounded-full">
                Dental Wellness Blog
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold font-['Outfit'] text-slate-900 mt-3">
                Expert Tips for Oral Hygiene
              </h2>
            </div>
            <p className="text-slate-600 max-w-md mt-4 md:mt-0 text-sm sm:text-base">
              Explore professional insights and articles on maintaining a healthy, radiant smile every day.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {blogPosts.map((blog) => (
              <div 
                key={blog.id}
                className="bg-slate-50 rounded-2xl overflow-hidden border border-slate-200/80 shadow-md hover:shadow-xl hover:border-sky-300 transition-all duration-300 flex flex-col group cursor-pointer"
                onClick={() => setSelectedBlog(blog)}
              >
                <div className="relative h-52 overflow-hidden">
                  <img 
                    src={blog.image} 
                    alt={blog.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-teal-700 shadow-sm">
                    {blog.readTime}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="text-xs text-slate-400 mb-1.5 font-medium">{blog.date} • By {blog.author}</div>
                    <h3 className="text-xl font-bold font-['Outfit'] text-slate-900 group-hover:text-sky-600 transition-colors line-clamp-2">
                      {blog.title}
                    </h3>
                    <p className="text-slate-600 text-sm mt-2 line-clamp-2 leading-relaxed">
                      {blog.excerpt}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200/60 flex items-center justify-between">
                    <span className="text-xs font-semibold text-sky-600">Oral Health Care</span>
                    <button 
                      className="text-sky-600 font-semibold text-sm flex items-center gap-1 group-hover:translate-x-1 transition-transform"
                    >
                      <span>Read More</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Appointment Booking Section */}
      <section id="booking" className="py-20 bg-gradient-to-br from-slate-900 via-slate-800 to-sky-950 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-sky-600/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal-600/10 rounded-full blur-3xl"></div>

        <div className="max-w-5xl mx-auto px-4 lg:px-12 relative z-10">
          
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-teal-400 font-bold uppercase tracking-wider text-xs bg-teal-950/80 px-3.5 py-1.5 rounded-full border border-teal-800/50">
              Schedule Visit
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold font-['Outfit'] mt-3 text-white">
              Book Your Appointment Today
            </h2>
            <p className="text-slate-300 mt-3 text-base">
              Fill out the form below and our care coordinators will confirm your appointment within 2 hours.
            </p>
            {currentUser && (
              <p className="mt-2 text-xs text-sky-300 font-medium bg-sky-950/60 py-1.5 px-3 rounded-full inline-block border border-sky-800/40">
                Logged in as {currentUser.email} • Your booking will be securely saved to your account.
              </p>
            )}
          </div>

          <div className="bg-white text-slate-800 rounded-3xl shadow-2xl p-6 sm:p-10 border border-slate-100">
            {errorMessage && (
              <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-rose-700 text-sm">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleBookSubmit} className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">First Name *</label>
                  <input 
                    type="text" 
                    name="firstName" 
                    required 
                    value={formData.firstName}
                    onChange={handleFormChange}
                    placeholder="John" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Last Name *</label>
                  <input 
                    type="text" 
                    name="lastName" 
                    required 
                    value={formData.lastName}
                    onChange={handleFormChange}
                    placeholder="Doe" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Phone Number *</label>
                  <input 
                    type="tel" 
                    name="phone" 
                    required 
                    value={formData.phone}
                    onChange={handleFormChange}
                    placeholder="+1 (555) 000-0000" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Email Address *</label>
                  <input 
                    type="email" 
                    name="email" 
                    required 
                    value={formData.email}
                    onChange={handleFormChange}
                    placeholder="john.doe@example.com" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Select Dental Service *</label>
                  <select 
                    name="service" 
                    required 
                    value={formData.service}
                    onChange={handleFormChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all text-sm"
                  >
                    <option value="">-- Choose Treatment --</option>
                    {services.map(s => (
                      <option key={s.id} value={s.title}>{s.title}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Preferred Doctor (Optional)</label>
                  <select 
                    name="doctor" 
                    value={formData.doctor}
                    onChange={handleFormChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all text-sm"
                  >
                    <option value="">-- Any Available Doctor --</option>
                    {doctors.map(d => (
                      <option key={d.id} value={d.name}>{d.name} ({d.role.split(' ')[0]})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Preferred Date *</label>
                  <input 
                    type="date" 
                    name="date" 
                    required 
                    value={formData.date}
                    onChange={handleFormChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Preferred Time *</label>
                  <select 
                    name="time" 
                    required 
                    value={formData.time}
                    onChange={handleFormChange}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all text-sm"
                  >
                    <option value="">-- Choose Time Slot --</option>
                    <option value="09:00 AM">09:00 AM - Morning Slot</option>
                    <option value="11:00 AM">11:00 AM - Morning Slot</option>
                    <option value="02:00 PM">02:00 PM - Afternoon Slot</option>
                    <option value="04:00 PM">04:00 PM - Evening Slot</option>
                    <option value="06:00 PM">06:00 PM - Late Evening Slot</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">Additional Notes / Symptoms (Optional)</label>
                <textarea 
                  name="message" 
                  rows={3}
                  value={formData.message}
                  onChange={handleFormChange}
                  placeholder="Mention any specific pain, dental history, or requests..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all text-sm"
                ></textarea>
              </div>

              <button 
                type="submit" 
                disabled={submitting}
                className="w-full bg-gradient-to-r from-sky-600 to-teal-600 text-white font-bold py-4 rounded-xl shadow-xl shadow-sky-600/25 hover:from-sky-700 hover:to-teal-700 transition-all text-base flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {submitting ? (
                  <span>Processing Appointment...</span>
                ) : (
                  <>
                    <span>Confirm & Book Appointment</span>
                    <CheckCircle2 className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>

            {/* User Appointments List if Logged In */}
            {currentUser && userAppointments.length > 0 && (
              <div className="mt-12 pt-8 border-t border-slate-200">
                <h4 className="font-bold text-slate-900 text-lg mb-4">Your Saved Appointments ({userAppointments.length})</h4>
                <div className="grid sm:grid-cols-2 gap-4">
                  {userAppointments.map((appt) => (
                    <div key={appt.id || appt.createdAt} className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1 text-sm">
                      <div className="flex justify-between items-center font-bold text-sky-700">
                        <span>{appt.service}</span>
                        <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md">{appt.status || 'Confirmed'}</span>
                      </div>
                      <div className="text-slate-600 text-xs">Date: {appt.date} at {appt.time}</div>
                      {appt.doctor && <div className="text-slate-600 text-xs">Doctor: {appt.doctor}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>
      </section>

      {/* Success Modal */}
      {successModal.show && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 text-center space-y-6 shadow-2xl animate-fadeIn">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-2xl font-bold font-['Outfit'] text-slate-900">Appointment Confirmed!</h3>
              <p className="text-slate-600 text-sm">
                Thank you, <strong className="text-slate-800">{successModal.appointment.firstName}</strong>. Your appointment request has been successfully registered and saved to Firestore.
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-left space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Reference ID:</span>
                <span className="font-bold text-sky-700">{successModal.appointment.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Service:</span>
                <span className="font-semibold text-slate-800">{successModal.appointment.service}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date & Time:</span>
                <span className="font-semibold text-slate-800">{successModal.appointment.date} at {successModal.appointment.time}</span>
              </div>
            </div>

            <p className="text-xs text-slate-500">
              We have sent a confirmation SMS & Email to <span className="font-medium text-slate-700">{successModal.appointment.email}</span>.
            </p>

            <button 
              onClick={() => setSuccessModal({ show: false, appointment: null })}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-xl transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Contact Section & Map */}
      <section id="contact" className="py-20 bg-slate-50 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 lg:px-12 grid lg:grid-cols-12 gap-12">
          
          <div className="lg:col-span-6 space-y-8">
            <div>
              <span className="text-teal-600 font-bold uppercase tracking-wider text-xs bg-teal-50 px-3.5 py-1.5 rounded-full">
                Get In Touch
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold font-['Outfit'] text-slate-900 mt-3">
                Visit Our State-of-the-Art Clinic
              </h2>
              <p className="text-slate-600 mt-3 text-base">
                Conveniently located in Beverly Hills with ample parking and wheelchair accessibility.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-start gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
                <div className="w-12 h-12 bg-sky-100 text-sky-600 rounded-xl flex items-center justify-center shrink-0">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base">Clinic Address</h4>
                  <p className="text-slate-600 text-sm mt-1">742 Evergreen Terrace, Suite 400, Beverly Hills, CA 90210</p>
                </div>
              </div>

              <div className="flex items-start gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
                <div className="w-12 h-12 bg-teal-100 text-teal-600 rounded-xl flex items-center justify-center shrink-0">
                  <Phone className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base">Phone & WhatsApp</h4>
                  <p className="text-slate-600 text-sm mt-1">+1 (800) 555-2872 / +1 (555) 328-4687</p>
                </div>
              </div>

              <div className="flex items-start gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
                <div className="w-12 h-12 bg-sky-100 text-sky-600 rounded-xl flex items-center justify-center shrink-0">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-base">Opening Hours</h4>
                  <p className="text-slate-600 text-sm mt-1">Monday - Saturday: 8:00 AM - 8:00 PM</p>
                  <p className="text-slate-600 text-sm">Sunday: 10:00 AM - 4:00 PM (Emergency care available 24/7)</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-3xl overflow-hidden shadow-xl border border-slate-200 h-[450px] lg:h-full relative bg-slate-200 flex flex-col items-center justify-center">
            <iframe 
              title="AuraSmile Clinic Location Map"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3305.7441315570535!2d-118.40035682347712!3d34.07362007315754!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x80c2bc04d6d148b1%3A0x6733cb1267981504!2sBeverly%20Hills%2C%20CA%2090210!5e0!3m2!1sen!2sus!4v1700000000000!5m2!1sen!2sus"
              width="100%" 
              height="100%" 
              style={{ border: 0 }} 
              allowFullScreen={true} 
              loading="lazy" 
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full"
            ></iframe>
          </div>

        </div>
      </section>

      {/* Floating WhatsApp Button */}
      <a 
        href="https://wa.me/18005552872" 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-24 right-6 z-40 w-14 h-14 bg-emerald-500 text-white rounded-full flex items-center justify-center shadow-2xl hover:bg-emerald-600 hover:scale-110 transition-all group"
        aria-label="Chat on WhatsApp"
      >
        <MessageSquare className="w-7 h-7" />
        <span className="absolute right-16 bg-slate-900 text-white text-xs font-semibold px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg pointer-events-none">
          Chat on WhatsApp
        </span>
      </a>

      {/* Gemini AI Chatbot */}
      <GeminiChatbot />

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-16 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 lg:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 pb-12 border-b border-slate-800">
          
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 to-teal-500 flex items-center justify-center text-white">
                <Smile className="w-6 h-6" />
              </div>
              <span className="text-2xl font-bold font-['Outfit'] text-white tracking-tight">
                AuraSmile
              </span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed max-w-sm">
              Dedicated to delivering world-class, pain-free dental care using advanced technology, elite specialists, and uncompromised patient comfort.
            </p>
            <div className="pt-2 text-sm text-slate-300">
              <p>Emergency Hotline: <strong className="text-sky-400">+1 (800) 555-2872</strong></p>
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold font-['Outfit'] mb-4 text-base">Quick Links</h4>
            <ul className="space-y-2.5 text-sm">
              <li><button onClick={() => scrollToSection('home')} className="hover:text-sky-400 transition-colors">Home</button></li>
              <li><button onClick={() => scrollToSection('3d-viewer')} className="hover:text-sky-400 transition-colors">3D Anatomy</button></li>
              <li><button onClick={() => scrollToSection('about')} className="hover:text-sky-400 transition-colors">About Us</button></li>
              <li><button onClick={() => scrollToSection('services')} className="hover:text-sky-400 transition-colors">Our Services</button></li>
              <li><button onClick={() => scrollToSection('doctors')} className="hover:text-sky-400 transition-colors">Our Doctors</button></li>
              <li><button onClick={() => scrollToSection('contact')} className="hover:text-sky-400 transition-colors">Contact Us</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold font-['Outfit'] mb-4 text-base">Dental Services</h4>
            <ul className="space-y-2.5 text-sm">
              <li><button onClick={() => scrollToSection('services')} className="hover:text-sky-400 transition-colors">Dental Implants</button></li>
              <li><button onClick={() => scrollToSection('services')} className="hover:text-sky-400 transition-colors">Clear Aligners</button></li>
              <li><button onClick={() => scrollToSection('services')} className="hover:text-sky-400 transition-colors">Teeth Whitening</button></li>
              <li><button onClick={() => scrollToSection('services')} className="hover:text-sky-400 transition-colors">Root Canal Treatment</button></li>
              <li><button onClick={() => scrollToSection('services')} className="hover:text-sky-400 transition-colors">Wisdom Tooth Removal</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold font-['Outfit'] mb-4 text-base">Working Hours</h4>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>Mon - Fri: 8:00 AM - 8:00 PM</li>
              <li>Saturday: 8:00 AM - 6:00 PM</li>
              <li>Sunday: 10:00 AM - 4:00 PM</li>
              <li className="pt-2 text-emerald-400 font-semibold">24/7 Emergency Support Available</li>
            </ul>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 lg:px-12 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} AuraSmile Advanced Dental Care. All rights reserved.</p>
          <div className="flex gap-6 mt-4 sm:mt-0">
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-400 cursor-pointer">Patient Rights</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
