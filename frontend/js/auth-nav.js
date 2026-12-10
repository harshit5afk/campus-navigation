/**
 * Global authentication & Emergency Contacts management component.
 * Attaches to topbar on index.html and floor-viewer.html, and handles
 * the emergency contacts modal with offline/local fallback and cloud sync.
 */
const AuthNav = (() => {

  let currentUser = null;
  const LOCAL_CONTACTS_KEY = 'campusNavLocalContacts';

  const DEFAULT_CAMPUS_HELPLINES = [
    { id: 'campus-sec', name: 'Campus Security Control Room', phone: '+91 80 2846 1234', relationship: '24/7 Security Desk', isOfficial: true },
    { id: 'campus-amb', name: 'Medical Emergency / Ambulance', phone: '108', relationship: 'Emergency Medical Service', isOfficial: true },
    { id: 'campus-women', name: 'Women Safety Helpline', phone: '1091', relationship: 'Police & Student Safety', isOfficial: true }
  ];

  // ---------------- Local Storage Helpers ----------------

  function getLocalContacts() {
    try {
      const raw = localStorage.getItem(LOCAL_CONTACTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveLocalContact(contact) {
    const contacts = getLocalContacts();
    contacts.push(contact);
    localStorage.setItem(LOCAL_CONTACTS_KEY, JSON.stringify(contacts));
  }

  function removeLocalContact(id) {
    const contacts = getLocalContacts().filter(c => c.id !== id);
    localStorage.setItem(LOCAL_CONTACTS_KEY, JSON.stringify(contacts));
  }

  async function syncLocalContactsToServer() {
    const token = Api.getToken();
    if (!token) return;

    const localList = getLocalContacts();
    if (!localList || localList.length === 0) return;

    for (const c of localList) {
      try {
        await Api.createContact({
          name: c.name,
          phone: c.phone,
          relationship: c.relationship
        });
      } catch (e) {
        console.warn('Could not sync local contact to server:', c.name, e);
      }
    }
    localStorage.removeItem(LOCAL_CONTACTS_KEY);
  }

  // ---------------- App Init & Auth Check ----------------

  async function init() {
    setupAuthUI();
    setupContactsModal();
    await checkAuth();
  }

  async function checkAuth() {
    const token = Api.getToken();
    if (!token) {
      currentUser = null;
      renderLoggedOut();
      return;
    }

    const cached = Api.getUser();
    if (cached) {
      currentUser = cached;
      renderLoggedIn(currentUser);
    }

    try {
      const user = await Api.getProfile();
      currentUser = user;
      Api.setUser(user);
      renderLoggedIn(user);

      // Auto-sync any local contacts created while logged out
      await syncLocalContactsToServer();
    } catch (err) {
      console.warn('Auth token expired or invalid:', err);
      Api.clearToken();
      currentUser = null;
      renderLoggedOut();
    }
  }

  function renderLoggedOut() {
    const container = document.getElementById('authNavContainer');
    if (!container) return;
    container.innerHTML = `
      <a class="topbar-btn topbar-btn-login" href="login.html" id="topbarLoginBtn">
        <span class="auth-btn-icon">&#128100;</span> Sign In
      </a>
    `;
  }

  function renderLoggedIn(user) {
    const container = document.getElementById('authNavContainer');
    if (!container) return;

    const initials = (user.name || 'User')
      .split(' ')
      .map(w => w[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();

    container.innerHTML = `
      <div class="user-chip-wrap" id="userChipWrap">
        <button class="user-chip" id="userChipBtn" type="button" aria-expanded="false" aria-haspopup="true">
          <span class="user-avatar">${initials}</span>
          <span class="user-name">${UI.escapeHtml(user.name)}</span>
          <span class="user-arrow">&#9662;</span>
        </button>
        <div class="user-dropdown hidden" id="userDropdown" role="menu">
          <div class="user-dropdown-header">
            <strong>${UI.escapeHtml(user.name)}</strong>
            <span class="user-dropdown-email">${UI.escapeHtml(user.email)}</span>
            <span class="user-role-badge">${UI.escapeHtml(user.role || 'STUDENT')}</span>
          </div>
          <button class="user-dropdown-item" id="openContactsMenuItem" type="button" role="menuitem">
            <span>&#128222;</span> Emergency Contacts
          </button>
          <a class="user-dropdown-item" href="floor-viewer.html" role="menuitem">
            <span>&#128506;</span> Indoor Floor Maps
          </a>
          <div class="user-dropdown-divider"></div>
          <button class="user-dropdown-item user-dropdown-danger" id="logoutMenuItem" type="button" role="menuitem">
            <span>&#128682;</span> Sign Out
          </button>
        </div>
      </div>
    `;

    // Dropdown toggle
    const chipBtn = document.getElementById('userChipBtn');
    const dropdown = document.getElementById('userDropdown');
    if (chipBtn && dropdown) {
      chipBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = !dropdown.classList.contains('hidden');
        dropdown.classList.toggle('hidden', isOpen);
        chipBtn.setAttribute('aria-expanded', String(!isOpen));
      });
    }

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#userChipWrap') && dropdown) {
        dropdown.classList.add('hidden');
        if (chipBtn) chipBtn.setAttribute('aria-expanded', 'false');
      }
    });

    const contactsItem = document.getElementById('openContactsMenuItem');
    if (contactsItem) {
      contactsItem.addEventListener('click', () => {
        if (dropdown) dropdown.classList.add('hidden');
        openContactsModal();
      });
    }

    const logoutItem = document.getElementById('logoutMenuItem');
    if (logoutItem) {
      logoutItem.addEventListener('click', () => {
        Api.clearToken();
        currentUser = null;
        renderLoggedOut();
        if (typeof UI !== 'undefined' && UI.toast) {
          UI.toast('You have signed out.');
        }
      });
    }
  }

  function setupAuthUI() {
    const sosBtn = document.getElementById('sosContactsBtn');
    if (sosBtn) {
      sosBtn.addEventListener('click', () => openContactsModal());
    }
  }

  // ---------------- Emergency Contacts Modal ----------------

  function setupContactsModal() {
    const modal = document.getElementById('contactsModal');
    if (!modal) return;

    const closeBtn = document.getElementById('contactsModalClose');
    if (closeBtn) {
      closeBtn.addEventListener('click', closeContactsModal);
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeContactsModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
        closeContactsModal();
      }
    });

    const showFormBtn = document.getElementById('showAddContactFormBtn');
    const addForm = document.getElementById('addContactForm');
    const cancelBtn = document.getElementById('cancelAddContactBtn');

    if (showFormBtn && addForm) {
      showFormBtn.addEventListener('click', () => {
        addForm.classList.remove('hidden');
        showFormBtn.classList.add('hidden');
        const nameInput = document.getElementById('contactNameInput');
        if (nameInput) nameInput.focus();
      });
    }

    if (cancelBtn && addForm && showFormBtn) {
      cancelBtn.addEventListener('click', () => {
        addForm.classList.add('hidden');
        showFormBtn.classList.remove('hidden');
        addForm.reset();
      });
    }

    if (addForm) {
      addForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nameInput = document.getElementById('contactNameInput');
        const phoneInput = document.getElementById('contactPhoneInput');
        const relInput = document.getElementById('contactRelInput');
        const saveBtn = document.getElementById('saveContactBtn');

        const name = nameInput ? nameInput.value.trim() : '';
        const phone = phoneInput ? phoneInput.value.trim() : '';
        const relationship = relInput ? relInput.value : 'Contact';

        if (!name || !phone) {
          alert('Please enter both name and phone number.');
          return;
        }

        if (saveBtn) {
          saveBtn.disabled = true;
          saveBtn.textContent = 'Saving...';
        }

        try {
          const token = Api.getToken();
          if (token) {
            try {
              await Api.createContact({ name, phone, relationship });
              if (typeof UI !== 'undefined' && UI.toast) {
                UI.toast(`Emergency contact "${name}" saved to your account`);
              }
            } catch (apiErr) {
              console.warn('Failed saving to server, saving locally:', apiErr);
              saveLocalContact({
                id: 'loc_' + Date.now(),
                name,
                phone,
                relationship,
                isLocal: true
              });
              if (typeof UI !== 'undefined' && UI.toast) {
                UI.toast(`Saved "${name}" on this device`, 'warn');
              }
            }
          } else {
            saveLocalContact({
              id: 'loc_' + Date.now(),
              name,
              phone,
              relationship,
              isLocal: true
            });
            if (typeof UI !== 'undefined' && UI.toast) {
              UI.toast(`Saved "${name}" on this device`);
            }
          }

          addForm.reset();
          addForm.classList.add('hidden');
          if (showFormBtn) showFormBtn.classList.remove('hidden');
          await loadContacts();
        } catch (err) {
          alert(err.message || 'Failed to save contact');
        } finally {
          if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.textContent = 'Save Contact';
          }
        }
      });
    }
  }

  async function openContactsModal() {
    const modal = document.getElementById('contactsModal');
    if (!modal) return;
    modal.classList.remove('hidden');

    // Render immediately so user never waits on blank loading
    renderImmediateContacts();
    await loadContacts();
  }

  function closeContactsModal() {
    const modal = document.getElementById('contactsModal');
    if (modal) modal.classList.add('hidden');
  }

  function renderImmediateContacts() {
    const localContacts = getLocalContacts();
    const initialList = [...DEFAULT_CAMPUS_HELPLINES, ...localContacts];
    renderContactsList(initialList);
  }

  async function loadContacts() {
    const localContacts = getLocalContacts();
    const token = Api.getToken();

    if (!token) {
      renderContactsList([...DEFAULT_CAMPUS_HELPLINES, ...localContacts]);
      updateSyncBanner(false);
      return;
    }

    try {
      const serverContacts = await Api.getContacts();
      const userContacts = (serverContacts || []).map(c => ({
        ...c,
        isServer: true
      }));

      // Merge avoiding duplicate phone numbers
      const phoneSet = new Set(userContacts.map(c => c.phone.replace(/\\s+/g, '')));
      const uniqueLocal = localContacts.filter(c => !phoneSet.has(c.phone.replace(/\\s+/g, '')));

      const all = [
        ...DEFAULT_CAMPUS_HELPLINES,
        ...userContacts,
        ...uniqueLocal
      ];

      renderContactsList(all);
      updateSyncBanner(true);
    } catch (err) {
      console.warn('Could not load server contacts:', err);
      renderContactsList([...DEFAULT_CAMPUS_HELPLINES, ...localContacts]);
      updateSyncBanner(Boolean(token));
    }
  }

  function updateSyncBanner(isLoggedIn) {
    const modalBody = document.querySelector('#contactsModal .modal-body');
    if (!modalBody) return;

    let banner = document.getElementById('contactsSyncBanner');
    if (!isLoggedIn) {
      if (!banner) {
        banner = document.createElement('div');
        banner.id = 'contactsSyncBanner';
        banner.className = 'contacts-sync-banner';
        const subtitle = modalBody.querySelector('.contacts-subtitle, .modal-subtitle');
        if (subtitle && subtitle.nextSibling) {
          modalBody.insertBefore(banner, subtitle.nextSibling);
        } else {
          modalBody.prepend(banner);
        }
      }
      banner.innerHTML = `&#128161; Contacts added here are saved on this device. <a href="login.html">Sign in</a> to save them to your student account.`;
    } else {
      if (banner) banner.remove();
    }
  }

  function renderContactsList(contacts) {
    const list = document.getElementById('contactsList');
    if (!list) return;

    if (!contacts || contacts.length === 0) {
      list.innerHTML = `
        <div class="contacts-empty">
          <p>No emergency contacts registered yet.</p>
          <p class="contacts-empty-hint">Add family members, guardians, or campus wardens for quick access.</p>
        </div>
      `;
      return;
    }

    list.innerHTML = contacts.map(c => `
      <div class="contact-card ${c.isOfficial ? 'contact-card-default' : ''}" data-contact-id="${c.id}">
        <div class="contact-info">
          <div class="contact-name">
            ${UI.escapeHtml(c.name)}
            ${c.isOfficial ? '<span class="badge-official">OFFICIAL</span>' : ''}
            ${c.isLocal ? '<span class="badge-local" title="Saved locally on this device">DEVICE</span>' : ''}
          </div>
          <div class="contact-meta">
            <span class="contact-rel">${UI.escapeHtml(c.relationship || 'Contact')}</span>
            <span class="contact-phone">${UI.escapeHtml(c.phone)}</span>
          </div>
        </div>
        <div class="contact-actions">
          <a href="tel:${encodeURIComponent(c.phone.replace(/\\s+/g, ''))}" class="contact-call-btn" title="Call Now">
            <span>&#128222;</span> Call
          </a>
          ${!c.isOfficial ? `
            <button class="contact-delete-btn" type="button" data-delete-id="${c.id}" title="Remove Contact">
              &times;
            </button>
          ` : ''}
        </div>
      </div>
    `).join('');

    // Wire delete buttons
    list.querySelectorAll('[data-delete-id]').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-delete-id');
        if (!confirm('Remove this emergency contact?')) return;

        try {
          if (String(id).startsWith('loc_')) {
            removeLocalContact(id);
          } else {
            await Api.deleteContact(id);
          }
          await loadContacts();
          if (typeof UI !== 'undefined' && UI.toast) {
            UI.toast('Contact removed');
          }
        } catch (err) {
          alert(err.message || 'Failed to remove contact');
        }
      });
    });
  }

  return {
    init,
    openContactsModal,
    closeContactsModal,
    checkAuth,
    getUser: () => currentUser
  };

})();

// Initialize on DOMContentLoaded or immediately if ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => AuthNav.init());
} else {
  AuthNav.init();
}
