import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const serviceModeLabels = {
  home_visit: 'Home visits',
  temple: 'Temple ceremonies',
  online_consultation: 'Online consultations',
};

const text = {
  en: {
    title: 'Find the right pandit for your pooja',
    subtitle: 'Thoughtful ceremonies begin with the right connection.',
    search: 'Find a pandit',
    book: 'Request booking',
    login: 'Log in',
    register: 'Create account',
    pandit: 'For pandits',
    customer: 'My bookings',
    admin: 'Admin',
    logout: 'Log out',
  },
  te: {
    title: 'మీ పూజ కోసం పండితుడిని కనుగొనండి',
    subtitle: 'హైదరాబాద్‌లో పూజ బుకింగ్',
    search: 'వెతకండి',
    book: 'బుకింగ్ అభ్యర్థన',
    login: 'లాగిన్',
    register: 'నమోదు',
    pandit: 'పండితుల డాష్‌బోర్డ్',
    customer: 'నా బుకింగ్‌లు',
    admin: 'అడ్మిన్',
    logout: 'లాగౌట్',
  },
  hi: {
    title: 'अपनी पूजा के लिए पंडित खोजें',
    subtitle: 'हैदराबाद में पूजा बुकिंग',
    search: 'खोजें',
    book: 'बुकिंग अनुरोध',
    login: 'लॉगिन',
    register: 'रजिस्टर',
    pandit: 'पंडित डैशबोर्ड',
    customer: 'मेरी बुकिंग',
    admin: 'एडमिन',
    logout: 'लॉगआउट',
  },
};

function App() {
  const [lang, setLang] = useState('en');
  const [page, setPage] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [poojas, setPoojas] = useState([]);
  const [pandits, setPandits] = useState([]);
  const [filters, setFilters] = useState({ pooja: '', language: '', area: '' });
  const [auth, setAuth] = useState(null);
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState('');
  const [selected, setSelected] = useState(null);
  const [booking, setBooking] = useState({ pooja: '', scheduled_at: '', address: '', language: 'te' });
  const [bookings, setBookings] = useState([]);
  const [profile, setProfile] = useState({
    display_name: '',
    phone: '',
    city: 'Hyderabad',
    area: '',
    service_areas: '',
    tradition: '',
    qualifications: '',
    languages: ['te'],
    experience_years: 0,
    service_modes: ['home_visit'],
    availability_notes: '',
    bio: '',
  });
  const [service, setService] = useState({ pooja: '', price: '' });
  const t = text[lang];

  function navigate(nextPage) {
    setPage(nextPage);
    setMenuOpen(false);
  }

  async function req(path, opts = {}) {
    const response = await fetch(API + path, {
      ...opts,
      headers: {
        'Content-Type': 'application/json',
        ...(auth ? { Authorization: 'Basic ' + auth } : {}),
        ...opts.headers,
      },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw Error(JSON.stringify(data));
    return data;
  }

  async function load() {
    try {
      setPoojas(await req('/poojas/'));
      setPandits(await req('/pandits/?city=Hyderabad'));
    } catch (error) {
      setNotice('API unavailable: ' + error.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function search() {
    try {
      const query = new URLSearchParams({
        city: 'Hyderabad',
        ...Object.fromEntries(Object.entries(filters).filter(([, value]) => value)),
      });
      setPandits(await req('/pandits/?' + query));
    } catch (error) {
      setNotice(error.message);
    }
  }

  async function login(event) {
    event.preventDefault();
    const token = btoa(unescape(encodeURIComponent(user + ':' + pass)));
    try {
      const response = await fetch(API + '/bookings/', { headers: { Authorization: 'Basic ' + token } });
      if (!response.ok) throw Error('Incorrect credentials');
      setAuth(token);
      setBookings(await response.json());
      setNotice('Logged in');
      navigate('customer');
    } catch (error) {
      setNotice(error.message);
    }
  }

  async function register(event) {
    event.preventDefault();
    try {
      await req('/register/', { method: 'POST', body: JSON.stringify({ username: user, password: pass, email }) });
      setNotice('Account created. Please log in.');
      navigate('login');
    } catch (error) {
      setNotice(error.message);
    }
  }

  async function myBookings() {
    if (!auth) {
      navigate('customer');
      return;
    }
    try {
      setBookings(await req('/bookings/'));
      navigate('customer');
    } catch (error) {
      setNotice(error.message);
    }
  }

  async function makeBooking(event) {
    event.preventDefault();
    try {
      await req('/bookings/', {
        method: 'POST',
        body: JSON.stringify({
          ...booking,
          pandit: selected.id,
          scheduled_at: new Date(booking.scheduled_at).toISOString(),
        }),
      });
      setNotice('Booking requested!');
      setSelected(null);
      await myBookings();
    } catch (error) {
      setNotice(error.message);
    }
  }

  async function createProfile(event) {
    event.preventDefault();
    if (!profile.languages.length) {
      setNotice('Select at least one language spoken.');
      return;
    }
    try {
      const payload = {
        ...profile,
        service_areas: profile.service_areas.split(',').map((area) => area.trim()).filter(Boolean),
      };
      await req('/pandit/me/', { method: 'POST', body: JSON.stringify(payload) });
      setNotice('Profile submitted for admin verification');
    } catch (error) {
      setNotice(error.message);
    }
  }

  async function addService(event) {
    event.preventDefault();
    try {
      await req('/pandit/services/', { method: 'POST', body: JSON.stringify(service) });
      setNotice('Service saved');
    } catch (error) {
      setNotice(error.message);
    }
  }

  async function changeStatus(id, status) {
    try {
      await req('/bookings/' + id + '/status/', { method: 'POST', body: JSON.stringify({ status }) });
      setNotice('Status updated');
      await myBookings();
    } catch (error) {
      setNotice(error.message);
    }
  }

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="nav-wrap">
          <button className="brand" type="button" onClick={() => navigate('home')} aria-label="PoojaConnect home">
            <span className="brand-mark" aria-hidden="true">ॐ</span>
            <span>Pooja<span className="brand-light">Connect</span></span>
          </button>
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
          <nav id="primary-navigation" className={`primary-nav${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
            <button className={page === 'home' ? 'nav-link active' : 'nav-link'} onClick={() => navigate('home')}>Home</button>
            <button className={page === 'customer' ? 'nav-link active' : 'nav-link'} onClick={myBookings}>{t.customer}</button>
            <button className={page === 'pandit' ? 'nav-link active' : 'nav-link'} onClick={() => navigate('pandit')}>{t.pandit}</button>
            <a className="nav-link" href="http://localhost:8000/admin/" target="_blank" rel="noreferrer">{t.admin}</a>
            <a className="nav-link guide-link" href="/poojaconnect-user-guide.pdf" download>
              <span aria-hidden="true">↗</span> User guide
            </a>
            <label className="language-picker">
              <span className="sr-only">Website language</span>
              <select value={lang} onChange={(event) => setLang(event.target.value)} aria-label="Website language">
                <option value="en">EN</option>
                <option value="te">తెలుగు</option>
                <option value="hi">हिन्दी</option>
              </select>
            </label>
            {auth ? (
              <button
                className="nav-login"
                onClick={() => { setAuth(null); navigate('home'); }}
              >
                {t.logout}
              </button>
            ) : (
              <button className="nav-login" onClick={() => navigate('login')}>{t.login}</button>
            )}
          </nav>
        </div>
      </header>

      <main className="main-content">
        {notice && (
          <div className="notice" role="status">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice('')} aria-label="Dismiss message">×</button>
          </div>
        )}

        {page === 'home' && (
          <>
            <section className="hero">
              <div className="hero-copy">
                <div className="eyebrow"><span className="eyebrow-dot" /> A more meaningful way to plan</div>
                <h1>{t.title}</h1>
                <p className="hero-description">{t.subtitle} Find verified local pandits, compare services, and send a booking request in minutes.</p>
                <div className="hero-proof">
                  <span><b>01</b> Find your ceremony</span>
                  <span><b>02</b> Meet local pandits</span>
                  <span><b>03</b> Request a date</span>
                </div>
              </div>
              <div className="hero-art" aria-hidden="true">
                <div className="sun-disc" />
                <div className="orbit orbit-one" />
                <div className="orbit orbit-two" />
                <div className="hero-lotus">✺</div>
                <div className="hero-art-caption"><span>Rooted in tradition</span><strong>Made for your moment.</strong></div>
                <span className="hero-spark spark-one">✦</span>
                <span className="hero-spark spark-two">✧</span>
              </div>
              <div className="search-panel">
                <div className="search-heading">
                  <span className="search-icon" aria-hidden="true">⌕</span>
                  <div><strong>Plan your pooja</strong><span>Tell us what you’re looking for</span></div>
                </div>
                <label className="search-field">
                  <span>Pooja ceremony</span>
                  <select aria-label="Pooja ceremony" value={filters.pooja} onChange={(event) => updateFilter('pooja', event.target.value)}>
                    <option value="">All ceremonies</option>
                    {poojas.map((pooja) => <option key={pooja.id} value={pooja.id}>{pooja.name}</option>)}
                  </select>
                </label>
                <label className="search-field">
                  <span>Language</span>
                  <select aria-label="Pandit language" value={filters.language} onChange={(event) => updateFilter('language', event.target.value)}>
                    <option value="">Any language</option>
                    <option value="te">Telugu</option>
                    <option value="hi">Hindi</option>
                    <option value="en">English</option>
                  </select>
                </label>
                <label className="search-field area-field">
                  <span>Your area</span>
                  <input placeholder="e.g. Malkajgiri" value={filters.area} onChange={(event) => updateFilter('area', event.target.value)} />
                </label>
                <button className="primary search-button" onClick={search}>{t.search}<span aria-hidden="true">→</span></button>
              </div>
            </section>

            <section className="results-section" aria-labelledby="pandits-heading">
              <div className="section-heading">
                <div>
                  <span className="section-kicker">YOUR COMMUNITY, YOUR TRADITIONS</span>
                  <h2 id="pandits-heading">Meet your local pandits</h2>
                </div>
                <span className="results-location"><span aria-hidden="true">⌖</span> Hyderabad, Telangana</span>
              </div>
              {pandits.length ? (
                <div className="pandit-grid">
                  {pandits.map((pandit, index) => (
                    <article className="pandit-card" key={pandit.id}>
                      <div className="pandit-card-top">
                        <div className={`pandit-avatar avatar-${index % 4}`} aria-hidden="true">
                          {pandit.display_name?.slice(0, 1)?.toUpperCase() || 'ॐ'}
                        </div>
                        <span className="verified-badge"><span aria-hidden="true">✓</span> Verified</span>
                      </div>
                      <h3>{pandit.display_name}</h3>
                      <p className="pandit-location"><span aria-hidden="true">⌖</span> {pandit.area}, {pandit.city}</p>
                      <div className="pandit-meta">
                        <span>{pandit.experience_years} years’ experience</span>
                        <span>{pandit.languages.join(' · ').toUpperCase()}</span>
                        {pandit.tradition && <span>{pandit.tradition}</span>}
                        {pandit.service_modes?.map((mode) => (
                          <span key={mode}>{serviceModeLabels[mode] || mode}</span>
                        ))}
                      </div>
                      {pandit.qualifications && <p className="pandit-detail"><strong>Training:</strong> {pandit.qualifications}</p>}
                      {pandit.service_areas?.length > 0 && <p className="pandit-detail"><strong>Also serves:</strong> {pandit.service_areas.join(', ')}</p>}
                      {pandit.availability_notes && <p className="pandit-detail"><strong>Availability:</strong> {pandit.availability_notes}</p>}
                      {pandit.bio && <p className="pandit-bio">{pandit.bio}</p>}
                      <div className="service-list">
                        {pandit.offerings.map((offering) => (
                          <div className="service-item" key={offering.pooja}>
                            <span>{offering.pooja_name}</span><strong>₹{offering.price}</strong>
                          </div>
                        ))}
                      </div>
                      <button
                        className="secondary-button"
                        onClick={() => {
                          setSelected(pandit);
                          setBooking({
                            ...booking,
                            pooja: pandit.offerings[0]?.pooja || '',
                            language: pandit.languages[0] || 'te',
                          });
                        }}
                        disabled={!pandit.offerings.length}
                      >
                        {t.book}<span aria-hidden="true">→</span>
                      </button>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <span className="empty-icon" aria-hidden="true">ॐ</span>
                  <h3>No verified pandits found just yet</h3>
                  <p>Try a different search, or check back as our Hyderabad community grows.</p>
                </div>
              )}
            </section>
          </>
        )}

        {page === 'login' && (
          <section className="form-page">
            <div className="form-intro"><span className="section-kicker">WELCOME BACK</span><h1>{t.login}</h1><p>Sign in to manage your pooja plans and bookings.</p></div>
            <div className="panel auth-panel">
              <form onSubmit={login}>
                <label>Username<input autoComplete="username" required value={user} onChange={(event) => setUser(event.target.value)} /></label>
                <label>Password<input autoComplete="current-password" type="password" required value={pass} onChange={(event) => setPass(event.target.value)} /></label>
                <button className="primary form-submit">{t.login}<span aria-hidden="true">→</span></button>
              </form>
              <p className="form-switch">New to PoojaConnect? <button type="button" onClick={() => navigate('register')}>Create an account</button></p>
            </div>
          </section>
        )}

        {page === 'register' && (
          <section className="form-page">
            <div className="form-intro"><span className="section-kicker">START YOUR JOURNEY</span><h1>{t.register}</h1><p>Create an account to request and manage bookings.</p></div>
            <div className="panel auth-panel">
              <form onSubmit={register}>
                <label>Username<input autoComplete="username" required value={user} onChange={(event) => setUser(event.target.value)} /></label>
                <label>Email<input autoComplete="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label>
                <label>Password<input autoComplete="new-password" type="password" minLength="8" required value={pass} onChange={(event) => setPass(event.target.value)} /></label>
                <button className="primary form-submit">{t.register}<span aria-hidden="true">→</span></button>
              </form>
              <p className="form-switch">Already have an account? <button type="button" onClick={() => navigate('login')}>Log in</button></p>
            </div>
          </section>
        )}

        {page === 'customer' && (
          <section className="dashboard-page">
            <div className="section-heading">
              <div><span className="section-kicker">YOUR ACCOUNT</span><h1>My bookings</h1></div>
              <a className="text-link" href="/poojaconnect-user-guide.pdf" download>How to use PoojaConnect <span aria-hidden="true">↗</span></a>
            </div>
            {!auth ? (
              <div className="empty-state">
                <span className="empty-icon" aria-hidden="true">✦</span>
                <h3>Log in to see your bookings</h3>
                <button className="primary" onClick={() => navigate('login')}>{t.login}<span aria-hidden="true">→</span></button>
              </div>
            ) : bookings.length ? (
              <div className="booking-list">
                {bookings.map((item) => (
                  <article className="booking-card" key={item.id}>
                    <div className="booking-top"><strong>Booking #{item.id}</strong><span className={`status-pill status-${item.status}`}>{item.status}</span></div>
                    <h3>{item.pooja_name}</h3>
                    <p className="booking-detail">{item.customer} <span>·</span> {item.pandit_name}</p>
                    <p className="booking-detail">{new Date(item.scheduled_at).toLocaleString()} <span>·</span> ₹{item.price}</p>
                    <p className="booking-address">{item.address}</p>
                    <div className="booking-actions">
                      {item.status === 'requested' && <><button onClick={() => changeStatus(item.id, 'accepted')}>Accept (Pandit only)</button><button onClick={() => changeStatus(item.id, 'rejected')}>Reject (Pandit only)</button></>}
                      {item.status === 'accepted' && <button onClick={() => changeStatus(item.id, 'completed')}>Mark complete (Pandit only)</button>}
                      {['requested', 'accepted'].includes(item.status) && <button onClick={() => changeStatus(item.id, 'cancelled')}>Cancel (Customer only)</button>}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <span className="empty-icon" aria-hidden="true">✦</span>
                <h3>Your next ceremony starts here</h3>
                <p>You don’t have any bookings yet. Find a verified pandit to get started.</p>
                <button className="primary" onClick={() => navigate('home')}>Explore pandits<span aria-hidden="true">→</span></button>
              </div>
            )}
          </section>
        )}

        {page === 'pandit' && (
          <section className="dashboard-page">
            <div className="section-heading"><div><span className="section-kicker">GROW YOUR PRACTICE</span><h1>Pandit dashboard</h1></div></div>
            {!auth ? (
              <div className="empty-state">
                <span className="empty-icon" aria-hidden="true">ॐ</span>
                <h3>Welcome, pandit ji</h3>
                <p>Log in to create your profile and connect with families in Hyderabad.</p>
                <button className="primary" onClick={() => navigate('login')}>{t.login}<span aria-hidden="true">→</span></button>
              </div>
            ) : (
              <div className="dashboard-grid">
                <div className="panel">
                  <span className="section-kicker">STEP 01 · YOUR PROFILE</span>
                  <h2>Create your pandit profile</h2>
                  <p className="panel-description">Add the details families use to choose a pandit. Admin approval is required before your profile appears in search.</p>
                  <form className="profile-form" onSubmit={createProfile}>
                    <label>Public display name
                      <input required value={profile.display_name} onChange={(event) => setProfile({ ...profile, display_name: event.target.value })} placeholder="Name families will see" />
                    </label>
                    <label>Phone number
                      <input required type="tel" value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} placeholder="Include area or country code" />
                    </label>
                    <div className="field-row">
                      <label>City
                        <input readOnly value={profile.city} aria-describedby="city-availability-note" />
                        <span className="field-help" id="city-availability-note">PoojaConnect is currently onboarding pandits in Hyderabad only.</span>
                      </label>
                      <label>Primary service area
                        <input required value={profile.area} onChange={(event) => setProfile({ ...profile, area: event.target.value })} placeholder="e.g. Malkajgiri" />
                      </label>
                    </div>
                    <label>Other areas you serve
                      <input value={profile.service_areas} onChange={(event) => setProfile({ ...profile, service_areas: event.target.value })} placeholder="e.g. Sainikpuri, Alwal, Secunderabad" />
                      <span className="field-help">Separate areas with commas.</span>
                    </label>
                    <label>Tradition or lineage (sampradaya)
                      <input value={profile.tradition} onChange={(event) => setProfile({ ...profile, tradition: event.target.value })} placeholder="e.g. Smartha, Vaishnava" />
                    </label>
                    <label>Qualifications and Vedic training
                      <textarea value={profile.qualifications} onChange={(event) => setProfile({ ...profile, qualifications: event.target.value })} placeholder="Describe your studies, teachers, or certifications" />
                    </label>
                    <label>Years of experience
                      <input type="number" min="0" value={profile.experience_years} onChange={(event) => setProfile({ ...profile, experience_years: Number(event.target.value) })} />
                    </label>
                    <fieldset className="choice-group">
                      <legend>Languages spoken</legend>
                      <span className="field-help">Choose all that apply.</span>
                      <div className="choice-grid">
                        {[['te', 'Telugu'], ['hi', 'Hindi'], ['en', 'English']].map(([value, label]) => (
                          <label className="choice-option" key={value}>
                            <input
                              type="checkbox"
                              checked={profile.languages.includes(value)}
                              onChange={(event) => setProfile({
                                ...profile,
                                languages: event.target.checked
                                  ? [...profile.languages, value]
                                  : profile.languages.filter((language) => language !== value),
                              })}
                            />
                            <span>{label}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <fieldset className="choice-group">
                      <legend>Where you can perform</legend>
                      <span className="field-help">Select the service arrangements you offer.</span>
                      <div className="choice-grid">
                        {Object.entries(serviceModeLabels).map(([value, label]) => (
                          <label className="choice-option" key={value}>
                            <input
                              type="checkbox"
                              checked={profile.service_modes.includes(value)}
                              onChange={(event) => setProfile({
                                ...profile,
                                service_modes: event.target.checked
                                  ? [...profile.service_modes, value]
                                  : profile.service_modes.filter((mode) => mode !== value),
                              })}
                            />
                            <span>{label}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <label>Availability notes
                      <textarea value={profile.availability_notes} onChange={(event) => setProfile({ ...profile, availability_notes: event.target.value })} placeholder="Typical days, timings, or festival availability" />
                    </label>
                    <label>About you
                      <textarea value={profile.bio} onChange={(event) => setProfile({ ...profile, bio: event.target.value })} placeholder="Tell families about your experience and approach" />
                    </label>
                    <button className="primary form-submit">Submit profile<span aria-hidden="true">→</span></button>
                  </form>
                </div>
                <div className="panel">
                  <span className="section-kicker">STEP 02 · YOUR SERVICES</span>
                  <h2>Add a pooja service</h2>
                  <p className="panel-description">Choose a ceremony and set your service price.</p>
                  <form onSubmit={addService}>
                    <label>Pooja ceremony
                      <select required value={service.pooja} onChange={(event) => setService({ ...service, pooja: event.target.value })}>
                        <option value="">Choose a pooja</option>
                        {poojas.map((pooja) => <option value={pooja.id} key={pooja.id}>{pooja.name}</option>)}
                      </select>
                    </label>
                    <label>Price (₹)<input required type="number" min="1" step="0.01" value={service.price} onChange={(event) => setService({ ...service, price: event.target.value })} /></label>
                    <button className="primary form-submit">Save service<span aria-hidden="true">→</span></button>
                  </form>
                  <div className="dashboard-divider" />
                  <button className="secondary-button" onClick={myBookings}>Manage booking requests<span aria-hidden="true">→</span></button>
                </div>
              </div>
            )}
          </section>
        )}

        {selected && (
          <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
            <section className="modal" role="dialog" aria-modal="true" aria-labelledby="booking-title">
              <button className="close" type="button" onClick={() => setSelected(null)} aria-label="Close booking dialog">×</button>
              <span className="section-kicker">A MOMENT TO REMEMBER</span>
              <h2 id="booking-title">Book {selected.display_name}</h2>
              {!auth ? (
                <div className="modal-signin"><p>Please log in to request a booking.</p><button className="primary" onClick={() => { setSelected(null); navigate('login'); }}>{t.login}<span aria-hidden="true">→</span></button></div>
              ) : (
                <form onSubmit={makeBooking}>
                  <label>Pooja ceremony
                    <select required value={booking.pooja} onChange={(event) => setBooking({ ...booking, pooja: event.target.value })}>
                      {selected.offerings.map((offering) => <option value={offering.pooja} key={offering.pooja}>{offering.pooja_name} · ₹{offering.price}</option>)}
                    </select>
                  </label>
                  <label>Date and time<input required type="datetime-local" value={booking.scheduled_at} onChange={(event) => setBooking({ ...booking, scheduled_at: event.target.value })} /></label>
                  <label>Address<textarea required value={booking.address} onChange={(event) => setBooking({ ...booking, address: event.target.value })} /></label>
                  <label>Preferred language
                    <select value={booking.language} onChange={(event) => setBooking({ ...booking, language: event.target.value })}>
                      {selected.languages.map((language) => <option key={language} value={language}>{language.toUpperCase()}</option>)}
                    </select>
                  </label>
                  <button className="primary form-submit">Send booking request<span aria-hidden="true">→</span></button>
                </form>
              )}
            </section>
          </div>
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <button className="brand footer-brand" type="button" onClick={() => navigate('home')}>
            <span className="brand-mark" aria-hidden="true">ॐ</span><span>Pooja<span className="brand-light">Connect</span></span>
          </button>
          <p>Bringing your traditions closer to home.</p>
          <a href="/poojaconnect-user-guide.pdf" download>Download the user guide <span aria-hidden="true">↓</span></a>
          <small>© PoojaConnect · Hyderabad pilot · Booking requests only; online payments are not enabled.</small>
        </div>
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
