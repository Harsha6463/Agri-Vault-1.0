
import React, { useState, useEffect } from "react";
import {
  FaTractor, FaSeedling, FaHandshake,
  FaUsers, FaRegChartBar, FaLeaf, FaBullhorn,
  FaEnvelope, FaPhone, FaMapMarkerAlt,
  FaFacebookF, FaTwitter, FaInstagram, FaWhatsapp,
  FaArrowRight, FaArrowUp, FaCheckCircle, FaShieldAlt,
  FaChartLine, FaCoins,
  FaMobileAlt, FaBars, FaTimes,
  FaQuoteLeft, FaChevronDown, FaLock,
  FaFileAlt, FaShoppingBasket, FaWallet,
  FaLightbulb, FaHeadset, FaStar
} from "react-icons/fa";
import { Link, NavLink } from "react-router-dom";
import "./HomePage.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

// Centralized public image paths
const getAssetPath = (fileName) =>
  `${process.env.PUBLIC_URL || ""}/assets/${fileName}`;

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="custom-navbar">
      <div className="navbar-container">
        <a href="#home" className="custom-navbar-logo" onClick={closeMenu}>
          <img
            src={getAssetPath("logo.png")}
            alt="AgriVault Logo"
            onError={(e) =>
              console.error("Navbar logo failed:", e.currentTarget.src)
            }
          />
        </a>

        <button
          className="mobile-menu-btn"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>

        <ul className={`custom-navbar-links ${menuOpen ? "show-menu" : ""}`}>
          <li><a href="#home" onClick={closeMenu}>Home</a></li>
          <li><a href="#features" onClick={closeMenu}>Solutions</a></li>
          <li><a href="#overview" onClick={closeMenu}>Overview</a></li>
          <li><a href="#about" onClick={closeMenu}>About</a></li>
          <li><a href="#contact" onClick={closeMenu}>Contact</a></li>
          <li>
            <NavLink to="/login" className="nav-login" onClick={closeMenu}>
              Login
            </NavLink>
          </li>
          <li>
            <NavLink to="/register" className="nav-register" onClick={closeMenu}>
              Get Started <FaArrowRight />
            </NavLink>
          </li>
        </ul>
      </div>
    </nav>
  );
};

const features = [
  {
    icon: <FaTractor />,
    title: "Smart Farm Management",
    desc: "Manage farming activities, equipment and daily operations through one digital platform.",
    color: "green"
  },
  {
    icon: <FaWallet />,
    title: "Financial Assistance",
    desc: "Explore financial support opportunities and manage your agricultural funding journey.",
    color: "blue"
  },
  {
    icon: <FaHandshake />,
    title: "Digital Marketplace",
    desc: "Connect with buyers and sellers to discover agricultural products and opportunities.",
    color: "orange"
  },
  {
    icon: <FaChartLine />,
    title: "Advanced Analytics",
    desc: "Make informed decisions with organized farm data and insightful reports.",
    color: "purple"
  },
  {
    icon: <FaUsers />,
    title: "Farmer Community",
    desc: "Build meaningful connections and exchange knowledge with the farming community.",
    color: "teal"
  },
  {
    icon: <FaFileAlt />,
    title: "Document Management",
    desc: "Organize important agricultural and financial documents securely in one place.",
    color: "blue"
  },
  {
    icon: <FaLeaf />,
    title: "Sustainable Farming",
    desc: "Discover smarter practices that support long-term agricultural sustainability.",
    color: "green"
  },
  {
    icon: <FaBullhorn />,
    title: "Promotion & Advertising",
    desc: "Increase visibility for your agricultural products, services and business.",
    color: "orange"
  }
];

const stats = [
  { icon: <FaUsers />, value: "12,000+", label: "Farmers Registered" },
  { icon: <FaSeedling />, value: "45,000+", label: "Acres Managed" },
  { icon: <FaCoins />, value: "₹150 Cr+", label: "Funding Facilitated" },
  { icon: <FaChartLine />, value: "98%", label: "User Satisfaction" }
];

const steps = [
  {
    number: "01",
    icon: <FaUserIcon />,
    title: "Create Your Account",
    desc: "Register as a farmer, investor or platform user and set up your profile."
  },
  {
    number: "02",
    icon: <FaFileAlt />,
    title: "Explore Opportunities",
    desc: "Access farming tools, financial resources, marketplace and digital services."
  },
  {
    number: "03",
    icon: <FaChartLine />,
    title: "Grow With Confidence",
    desc: "Track activities, explore insights and build a stronger agricultural future."
  }
];

function FaUserIcon() {
  return <FaUsers />;
}

const benefits = [
  {
    icon: <FaShieldAlt />,
    title: "Secure Platform",
    desc: "A centralized digital environment designed to protect and organize your information."
  },
  {
    icon: <FaMobileAlt />,
    title: "Easy Accessibility",
    desc: "Access essential platform services through a convenient and responsive experience."
  },
  {
    icon: <FaLightbulb />,
    title: "Smarter Decisions",
    desc: "Use organized information and insights to make better farming decisions."
  },
  {
    icon: <FaHeadset />,
    title: "Dedicated Support",
    desc: "Get assistance when you need help navigating the platform."
  }
];

const testimonials = [
  {
    name: "Rajesh Kumar",
    role: "Agriculture Entrepreneur",
    text: "AgriVault brings useful agricultural services together in one place. It makes managing my farming activities much easier."
  },
  {
    name: "Suresh Reddy",
    role: "Progressive Farmer",
    text: "The platform gives me a convenient way to explore resources, manage documents and stay connected with opportunities."
  },
  {
    name: "Priya Sharma",
    role: "Agriculture Investor",
    text: "I appreciate having organized information and a simple digital experience for exploring agricultural opportunities."
  }
];

const faqs = [
  {
    question: "What is AgriVault?",
    answer: "AgriVault is a digital agriculture platform that brings together farm management, financial resources, marketplace services and other agricultural tools."
  },
  {
    question: "Who can register on AgriVault?",
    answer: "Farmers, investors and other eligible users can register using the appropriate account type available on the platform."
  },
  {
    question: "Can I manage agricultural documents?",
    answer: "Yes. The platform provides document management features to help users organize and access their important documents."
  },
  {
    question: "How can I get support?",
    answer: "You can contact the support team through the Contact Us page or use the contact details provided below."
  }
];

const HomePage = () => {
  const [activeFaq, setActiveFaq] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Show scroll-to-top button after scrolling down
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    // Check initial scroll position
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Smooth scroll to page top
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  return (
    <div className="homepage" id="home">
      <Navbar />

      {/* HERO SECTION */}
      <section
  className="hero-section"
  style={{
    "--hero-image": `url("${process.env.PUBLIC_URL}/assets/hero_1.jpg")`,
  }}
>
        <div className="hero-overlay"></div>

        <div className="hero-content">
          <div className="hero-badge">
            <FaLeaf /> SMART AGRICULTURE & FINANCE PLATFORM
          </div>

          <h1>
            Empowering Agriculture.
            <span> Growing a Better Future.</span>
          </h1>

          <p>
            One digital platform for smarter farming, financial opportunities,
            agricultural services and sustainable growth.
          </p>

          <div className="hero-buttons">
            <Link to="/register" className="hero-primary-btn">
              Get Started <FaArrowRight />
            </Link>
            <a href="#features" className="hero-secondary-btn">
              Explore Platform
            </a>
          </div>

          <div className="hero-trust">
            <div className="trust-avatars">
              <span><FaUsers /></span>
              <span><FaSeedling /></span>
              <span><FaHandshake /></span>
            </div>
            <div>
              <strong>Built for the farming community</strong>
              <small>Technology • Finance • Growth</small>
            </div>
          </div>
        </div>

        <div className="hero-dashboard-card">
          <div className="hero-card-top">
            <div>
              <span>PLATFORM OVERVIEW</span>
              <h3>AgriVault Insights</h3>
            </div>
            <div className="hero-live-status">
              <span></span> Platform
            </div>
          </div>

          <div className="hero-card-highlight">
            <div>
              <small>Digital Agriculture</small>
              <h2>Smart Growth</h2>
              <p>Building opportunities for agriculture</p>
            </div>
            <div className="hero-highlight-icon">
              <FaChartLine />
            </div>
          </div>

          <div className="hero-mini-stats">
            <div>
              <span><FaUsers /></span>
              <strong>Community</strong>
              <small>Farmer Network</small>
            </div>
            <div>
              <span><FaWallet /></span>
              <strong>Finance</strong>
              <small>Digital Resources</small>
            </div>
          </div>

          <div className="hero-card-bottom">
            <FaShieldAlt />
            Secure digital agriculture experience
          </div>
        </div>

        <div className="hero-scroll">
          <span></span> SCROLL TO EXPLORE
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="trust-strip">
        <div className="trust-strip-item">
          <FaShieldAlt />
          <span>Secure Digital Platform</span>
        </div>
        <div className="trust-strip-item">
          <FaLeaf />
          <span>Sustainable Agriculture</span>
        </div>
        <div className="trust-strip-item">
          <FaChartLine />
          <span>Data-Driven Insights</span>
        </div>
        <div className="trust-strip-item">
          <FaHandshake />
          <span>Connected Community</span>
        </div>
      </section>

      {/* PLATFORM OVERVIEW */}
      <section className="overview-section" id="overview">
        <div className="section-heading">
          <span className="section-eyebrow">PLATFORM OVERVIEW</span>
          <h2>Everything Agriculture, <span>In One Place.</span></h2>
          <p>
            Bringing agricultural services, financial opportunities and digital
            tools together for a more connected farming ecosystem.
          </p>
        </div>

        <div className="overview-dashboard">
          <div className="overview-main-card">
            <div className="overview-card-heading">
              <div>
                <span>YOUR AGRICULTURAL ECOSYSTEM</span>
                <h3>Grow with smarter solutions</h3>
              </div>
              <div className="overview-icon"><FaLeaf /></div>
            </div>

            <p>
              Discover a connected platform designed to simplify agricultural
              activities and help users explore new opportunities.
            </p>

            <div className="overview-progress">
              <div>
                <span>Farm Technology</span>
                <strong>Innovation</strong>
              </div>
              <div className="progress-track">
                <span style={{ width: "85%" }}></span>
              </div>
            </div>

            <div className="overview-progress">
              <div>
                <span>Digital Services</span>
                <strong>Connected</strong>
              </div>
              <div className="progress-track">
                <span style={{ width: "75%" }}></span>
              </div>
            </div>

            <Link to="/register" className="overview-link">
              Explore AgriVault <FaArrowRight />
            </Link>
          </div>

          <div className="overview-side-cards">
            <div className="overview-small-card overview-finance">
              <div className="small-card-icon"><FaWallet /></div>
              <span>FINANCIAL SERVICES</span>
              <h3>Funding & Finance</h3>
              <p>Explore agricultural financial opportunities.</p>
            </div>

            <div className="overview-small-card overview-market">
              <div className="small-card-icon"><FaShoppingBasket /></div>
              <span>MARKETPLACE</span>
              <h3>Market Connections</h3>
              <p>Discover products, buyers and sellers.</p>
            </div>
          </div>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="data-section" id="data">
        <div className="data-section-inner">
          <div className="data-heading">
            <div>
              <span className="section-eyebrow">OUR IMPACT</span>
              <h2>AgriVault in <span>Numbers</span></h2>
              <p>Building a stronger and more connected agricultural ecosystem.</p>
            </div>
            <div className="data-heading-icon"><FaRegChartBar /></div>
          </div>

          <div className="data-cards">
            {stats.map((item, index) => (
              <div className="data-card" key={index}>
                <div className="data-card-icon">{item.icon}</div>
                <h3>{item.value}</h3>
                <p>{item.label}</p>
                <div className="data-card-footer">
                  <FaArrowUp /> Platform highlights
                </div>
              </div>
            ))}
          </div>

          <p className="stats-disclaimer">
            Illustrative platform figures. Replace with verified live platform data where available.
          </p>
        </div>
      </section>

      {/* FEATURES */}
      <section className="features-section" id="features">
        <div className="section-heading">
          <span className="section-eyebrow">WHAT WE OFFER</span>
          <h2>Powerful Tools for <span>Modern Agriculture</span></h2>
          <p>
            Everything you need to manage, connect and grow your agricultural
            journey through one smart platform.
          </p>
        </div>

        <div className="feature-cards">
          {features.map((item, index) => (
            <div className="feature-card" key={index}>
              <div className={`feature-icon ${item.color}`}>
                {item.icon}
              </div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
              <Link to="/register" className="feature-link">
                Explore Feature <FaArrowRight />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="how-section">
        <div className="section-heading">
          <span className="section-eyebrow">SIMPLE PROCESS</span>
          <h2>Get Started in <span>Three Easy Steps</span></h2>
          <p>A simple digital journey to access agricultural opportunities.</p>
        </div>

        <div className="steps-container">
          {steps.map((step, index) => (
            <div className="step-card" key={index}>
              <div className="step-number">{step.number}</div>
              <div className="step-icon">{step.icon}</div>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
              {index !== 2 && <div className="step-arrow"><FaArrowRight /></div>}
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT */}
      <section className="about-section" id="about">
        <div className="about-image">
          <img
            src={getAssetPath("hero_5.jpg")}
            alt="Sustainable agriculture"
            onError={(e) =>
              console.error("About image failed:", e.currentTarget.src)
            }
          />
          <div className="about-image-label">
            <FaLeaf />
            <div>
              <strong>Growing Together</strong>
              <span>Technology meets agriculture</span>
            </div>
          </div>
        </div>

        <div className="about-content">
          <span className="section-eyebrow">ABOUT AGRIVAULT</span>
          <h2>Creating a Smarter Future for <span>Agriculture</span></h2>
          <p>
            AgriVault is designed to bring agricultural communities closer to
            digital innovation. We aim to simplify access to farming services,
            financial resources and business opportunities.
          </p>
          <p>
            Our vision is to support a connected agricultural ecosystem where
            technology helps farmers, investors and businesses move forward.
          </p>

          <div className="about-points">
            <div><FaCheckCircle /> Digital-first agricultural services</div>
            <div><FaCheckCircle /> Connected farming ecosystem</div>
            <div><FaCheckCircle /> Smarter financial opportunities</div>
            <div><FaCheckCircle /> Sustainable growth and innovation</div>
          </div>

          <Link to="/register" className="about-btn">
            Discover Our Platform <FaArrowRight />
          </Link>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="benefits-section">
        <div className="section-heading">
          <span className="section-eyebrow">WHY AGRIVAULT</span>
          <h2>Designed Around <span>Your Growth</span></h2>
          <p>Useful digital experiences to support modern agricultural needs.</p>
        </div>

        <div className="benefits-grid">
          {benefits.map((item, index) => (
            <div className="benefit-card" key={index}>
              <div className="benefit-icon">{item.icon}</div>
              <div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="testimonial-section">
        <div className="section-heading">
          <span className="section-eyebrow">COMMUNITY VOICES</span>
          <h2>Built for People Who <span>Grow</span></h2>
          <p>Discover what a connected digital agriculture experience can mean.</p>
        </div>

        <div className="testimonial-grid">
          {testimonials.map((item, index) => (
            <div className="testimonial-card" key={index}>
              <FaQuoteLeft className="quote-icon" />
              <div className="testimonial-stars">
                {[1, 2, 3, 4, 5].map(star => <FaStar key={star} />)}
              </div>
              <p>{item.text}</p>
              <div className="testimonial-person">
                <div className="testimonial-avatar">{item.name.charAt(0)}</div>
                <div>
                  <strong>{item.name}</strong>
                  <span>{item.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <p className="testimonial-note">
          Sample testimonials for layout preview. Replace with genuine customer feedback before publishing.
        </p>
      </section>

      {/* FAQ */}
      <section className="faq-section">
        <div className="faq-heading">
          <span className="section-eyebrow">NEED HELP?</span>
          <h2>Frequently Asked <span>Questions</span></h2>
          <p>Find answers to common questions about AgriVault.</p>
          <div className="faq-support">
            <FaHeadset />
            <div>
              <strong>Still have questions?</strong>
              <span>Our team is here to help.</span>
            </div>
            <Link to="/contactus">Contact Us <FaArrowRight /></Link>
          </div>
        </div>

        <div className="faq-list">
          {faqs.map((faq, index) => (
            <div className={`faq-item ${activeFaq === index ? "active" : ""}`} key={index}>
              <button
                className="faq-question"
                onClick={() => setActiveFaq(activeFaq === index ? -1 : index)}
                aria-expanded={activeFaq === index}
              >
                {faq.question}
                <FaChevronDown />
              </button>
              {activeFaq === index && (
                <div className="faq-answer">{faq.answer}</div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="final-cta">
        <div className="cta-decoration cta-decoration-one"></div>
        <div className="cta-decoration cta-decoration-two"></div>
        <div className="final-cta-content">
          <span>YOUR AGRICULTURAL JOURNEY STARTS HERE</span>
          <h2>Ready to Grow with <strong>AgriVault?</strong></h2>
          <p>
            Join a smarter agricultural ecosystem and discover the possibilities
            of digital farming.
          </p>
          <div className="final-cta-buttons">
            <Link to="/register" className="cta-white-btn">
              Create Your Account <FaArrowRight />
            </Link>
            <Link to="/login" className="cta-outline-btn">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section className="contact-section" id="contact">
        <div className="contact-intro">
          <span className="section-eyebrow">LET'S CONNECT</span>
          <h2>We're Here to <span>Help You Grow</span></h2>
          <p>
            Have a question, suggestion or need assistance? Reach out to our team.
          </p>
          <Link to="/contactus" className="contact-main-btn">
            Contact Support <FaArrowRight />
          </Link>
        </div>

        <div className="contact-details">
          <div className="contact-detail-card">
            <div><FaEnvelope /></div>
            <span>Email Us</span>
            <a href="mailto:farmit@farmconnect.com">farmit@farmconnect.com</a>
          </div>
          <div className="contact-detail-card">
            <div><FaPhone /></div>
            <span>Call Us</span>
            <a href="tel:+919390034150">+91 9390034150</a>
          </div>
          <div className="contact-detail-card">
            <div><FaMapMarkerAlt /></div>
            <span>Our Location</span>
            <p>Cyber Towers, Hi-Tech City, Hyderabad</p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-brand">
            <a href="#home" className="footer-logo">
              <img
                src={getAssetPath("logo.png")}
                alt="AgriVault"
                onError={(e) =>
                  console.error("Footer logo failed:", e.currentTarget.src)
                }
              />
            </a>
            <h3>Growing a Smarter Tomorrow.</h3>
            <p>
              Your digital partner for agricultural innovation, financial
              opportunities and sustainable growth.
            </p>
            <div className="footer-socials">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook"><FaFacebookF /></a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter"><FaTwitter /></a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram"><FaInstagram /></a>
              <a href="https://wa.me/919390034150" target="_blank" rel="noreferrer" aria-label="WhatsApp"><FaWhatsapp /></a>
            </div>
          </div>

          <div className="footer-column">
            <h4>Platform</h4>
            <a href="#features">Our Solutions</a>
            <a href="#overview">Platform Overview</a>
            <a href="#data">Our Impact</a>
            <a href="#about">About Us</a>
          </div>

          <div className="footer-column">
            <h4>Get Started</h4>
            <Link to="/login">Login</Link>
            <Link to="/register">Create Account</Link>
            <Link to="/contactus">Contact Support</Link>
            <a href="#home">Back to Top</a>
          </div>

          <div className="footer-column footer-contact">
            <h4>Contact Information</h4>
            <p><FaEnvelope /> farmit@farmconnect.com</p>
            <p><FaPhone /> +91 9390034150</p>
            <p><FaMapMarkerAlt /> Hi-Tech City, Hyderabad</p>
            <div className="footer-secure">
              <FaLock /> Digital-first platform experience
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} AgriVault. All rights reserved.</p>
          <span>Built for a smarter agricultural future <FaLeaf /></span>
        </div>
      </footer>

      {/* SCROLL TO TOP BUTTON */}
      {showScrollTop && (
        <button
          type="button"
          className="scroll-to-top"
          onClick={scrollToTop}
          aria-label="Scroll to top"
          title="Back to top"
        >
          <FaArrowUp />
        </button>
      )}

    </div>
  );
};

export default HomePage;
