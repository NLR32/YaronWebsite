tailwind.config = {
      theme: {
        extend: {
          fontFamily: {
            sans: ['Rubik', 'sans-serif'],
          },
          colors: {
            brand: {
              50: '#f0f7ff',
              100: '#e0effe',
              500: '#0284c7',
              600: '#0369a1',
              700: '#075985',
              800: '#0c4a6e',
              900: '#082f49',
              amber: '#f59e0b',
              accent: '#f97316'
            }
          }
        }
      }
    }

// State management: In-memory store of appointments with pre-populated real-world examples
    let appointments = [
      {
        id: "APT-1001",
        service: "טיפול תקופתי במוסך כולל איסוף והחזרת הרכב",
        plate: "452-98-301",
        car: "מאזדה CX-5 (2020)",
        date: "2026-09-17",
        timeSlot: "07:30 - 09:30",
        address: "העצמאות 44, כפר סבא",
        name: "יוסי ברק",
        phone: "052-4455667",
        email: "yossi.b@example.com",
        notes: "רעש קל בבלימה איטית",
        status: "מאושר"
      },
      {
        id: "APT-1002",
        service: "הכנה לטסט והעברת טסט עד הבית",
        plate: "78-112-90",
        car: "יונדאי i20 (2018)",
        date: "2026-09-18",
        timeSlot: "09:30 - 12:00",
        address: "סוקולוב 15, הרצליה",
        name: "שירה כהן",
        phone: "054-9988112",
        email: "shira.c@example.com",
        notes: "טסט פג תוקף ב-25 לחודש",
        status: "בטיפול"
      }
    ];

    // Current created appointment for the modal
    let latestAppointment = null;

    // Initialize on window load
    window.onload = function() {
      // Set default appointment date to tomorrow
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateString = tomorrow.toISOString().split('T')[0];
      const dateInput = document.getElementById('bookingDate');
      if (dateInput) {
        dateInput.value = dateString;
        dateInput.min = new Date().toISOString().split('T')[0];
      }

      // Initial render of admin table
      renderAdminAppointments();
      updateAdminStats();
      updateLiveEstimate();
    };

    // Tab Navigation Controller
    function switchTab(tabName) {
      // Hide all tabs
      document.querySelectorAll('.tab-content').forEach(el => {
        el.classList.add('hidden');
      });

      // Reset desktop nav classes
      document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('text-sky-700', 'bg-sky-50');
        btn.classList.add('text-slate-600');
      });

      // Show requested tab
      const targetTab = document.getElementById('tab-' + tabName);
      if (targetTab) {
        targetTab.classList.remove('hidden');
      }

      // Highlight active button
      const activeNav = document.getElementById('nav-' + tabName);
      if (activeNav) {
        activeNav.classList.remove('text-slate-600');
        activeNav.classList.add('text-sky-700', 'bg-sky-50');
      }

      // Scroll to top smoothly
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Mobile Menu Toggle
    function toggleMobileMenu() {
      const menu = document.getElementById('mobileMenu');
      if (menu) {
        menu.classList.toggle('hidden');
      }
    }

    // Toggle address input when location type changes
    function toggleAddressField(show) {
      const container = document.getElementById('addressContainer');
      if (container) {
        container.style.display = show ? 'block' : 'none';
      }
    }

    // Pre-fill booking service when clicked from service card
    function prefillBooking(serviceName) {
      switchTab('booking');
      const select = document.getElementById('bookingService');
      if (select) {
        select.value = serviceName;
      }
    }

    // Handle Appointment Form Submission
    function handleAppointmentSubmit(event) {
      event.preventDefault();

      const service = document.getElementById('bookingService').value;
      const plate = document.getElementById('bookingPlate').value.trim();
      const carModel = document.getElementById('bookingCarModel').value.trim();
      const carYear = document.getElementById('bookingCarYear').value.trim();
      const address = document.getElementById('bookingAddress').value.trim();
      const date = document.getElementById('bookingDate').value;
      const timeSlot = document.getElementById('bookingTimeSlot').value;
      const name = document.getElementById('bookingClientName').value.trim();
      const phone = document.getElementById('bookingClientPhone').value.trim();
      const email = document.getElementById('bookingClientEmail').value.trim();
      const notes = document.getElementById('bookingNotes').value.trim();

      const newApt = {
        id: "APT-" + Math.floor(1000 + Math.random() * 9000),
        service: service,
        plate: plate,
        car: `${carModel} ${carYear ? '(' + carYear + ')' : ''}`,
        date: date,
        timeSlot: timeSlot,
        address: address,
        name: name,
        phone: phone,
        email: email,
        notes: notes,
        status: "מאושר"
      };

      // Add to store
      appointments.unshift(newApt);
      latestAppointment = newApt;

      // Update admin UI
      renderAdminAppointments();
      updateAdminStats();

      // Show confirmation modal with calendar triggers
      showConfirmationModal(newApt);

      // Reset form
      document.getElementById('appointmentForm').reset();
    }

    // Show Confirmation Modal & Wire Calendar logic
    function showConfirmationModal(apt) {
      document.getElementById('modalService').textContent = apt.service;
      document.getElementById('modalCar').textContent = `${apt.car} [${apt.plate}]`;
      document.getElementById('modalDateTime').textContent = `${apt.date} (${apt.timeSlot})`;
      document.getElementById('modalAddress').textContent = apt.address;
      document.getElementById('modalClient').textContent = `${apt.name} (${apt.phone})`;
      document.getElementById('modalEmailSentTo').textContent = apt.email;

      // Setup Google Calendar direct link button
      const googleBtn = document.getElementById('btnGoogleCalendar');
      googleBtn.onclick = function() {
        openGoogleCalendar(apt);
      };

      // Setup .ics download button
      const icsBtn = document.getElementById('btnDownloadIcs');
      icsBtn.onclick = function() {
        downloadICS(apt);
      };

      // Setup WhatsApp quick confirmation
      const waBtn = document.getElementById('btnShareWhatsApp');
      waBtn.onclick = function() {
        const text = encodeURIComponent(`היי ירון! קבעתי הרגע תור באתר (${apt.id}):\nשירות: ${apt.service}\nרכב: ${apt.car} (${apt.plate})\nמועד: ${apt.date} בשעות ${apt.timeSlot}\nכתובת: ${apt.address}\nנא אשר הגעה. תודה, ${apt.name}`);
        window.open(`https://wa.me/972508889977?text=${text}`, '_blank');
      };

      const modal = document.getElementById('confirmationModal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeConfirmationModal() {
      const modal = document.getElementById('confirmationModal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    // Generate iCalendar (.ics) format and trigger instant download
    function downloadICS(apt) {
      const title = `ירון המברגון - ${apt.service} לרכב ${apt.plate}`;
      const description = `טיפול רכב אצל ירון המברגון\\nשירות: ${apt.service}\\nרכב: ${apt.car} (${apt.plate})\\nכתובת איסוף/שירות: ${apt.address}\\nטלפון ירון: 050-8889977\\nהערות: ${apt.notes || 'אין'}`;
      const location = apt.address;

      // Estimate time: extract starting hour or default to 08:00
      let startHour = 8;
      if (apt.timeSlot.includes('07:30')) startHour = 7.5;
      else if (apt.timeSlot.includes('09:30')) startHour = 9.5;
      else if (apt.timeSlot.includes('12:00')) startHour = 12;
      else if (apt.timeSlot.includes('15:00')) startHour = 15;

      const dateObj = new Date(apt.date);
      const year = dateObj.getFullYear();
      const month = String(dateObj.getMonth() + 1).padStart(2, '0');
      const day = String(dateObj.getDate()).padStart(2, '0');

      const hourStr = String(Math.floor(startHour)).padStart(2, '0');
      const minStr = startHour % 1 !== 0 ? '30' : '00';
      const dtStart = `${year}${month}${day}T${hourStr}${minStr}00`;

      // Duration: 2 hours
      const endHourStr = String(Math.floor(startHour + 2)).padStart(2, '0');
      const dtEnd = `${year}${month}${day}T${endHourStr}${minStr}00`;

      const icsContent = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Yaron HaMavregon//Car Services App//HE",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        `UID:${apt.id}-${Date.now()}@yaron-hamavregon.co.il`,
        `DTSTAMP:${year}${month}${day}T120000Z`,
        `DTSTART:${dtStart}`,
        `DTEND:${dtEnd}`,
        `SUMMARY:${title}`,
        `DESCRIPTION:${description}`,
        `LOCATION:${location}`,
        "STATUS:CONFIRMED",
        "BEGIN:VALARM",
        "TRIGGER:-PT120M",
        "ACTION:DISPLAY",
        "DESCRIPTION:תזכורת: טיפול לרכב עם ירון המברגון",
        "END:VALARM",
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n");

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.setAttribute('download', `appointment-${apt.id}.ics`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    // Google Calendar direct link builder
    function openGoogleCalendar(apt) {
      const title = encodeURIComponent(`ירון המברגון - ${apt.service} (${apt.plate})`);
      const details = encodeURIComponent(`טיפול רכב על ידי ירון המברגון\nרכב: ${apt.car}\nשירות: ${apt.service}\nטלפון ירון: 050-8889977\nכתובת: ${apt.address}\nהערות: ${apt.notes || 'אין'}`);
      const location = encodeURIComponent(apt.address);

      const dateClean = apt.date.replace(/-/g, '');
      let startH = "080000";
      let endH = "103000";
      if (apt.timeSlot.includes('07:30')) { startH = "073000"; endH = "100000"; }
      if (apt.timeSlot.includes('09:30')) { startH = "093000"; endH = "120000"; }
      if (apt.timeSlot.includes('12:00')) { startH = "120000"; endH = "143000"; }
      if (apt.timeSlot.includes('15:00')) { startH = "150000"; endH = "173000"; }

      const dates = `${dateClean}T${startH}/${dateClean}T${endH}`;
      const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`;
      window.open(url, '_blank');
    }

    // Export all appointments as unified calendar file
    function exportAllAppointmentsICS() {
      if (appointments.length === 0) {
        alert("אין תורים לייצוא.");
        return;
      }

      let events = [];
      appointments.forEach(apt => {
        const dateClean = apt.date.replace(/-/g, '');
        events.push(
          "BEGIN:VEVENT\r\n" +
          `UID:${apt.id}@yaron-hamavregon.co.il\r\n` +
          `DTSTART:${dateClean}T080000\r\n` +
          `DTEND:${dateClean}T100000\r\n` +
          `SUMMARY:ירון - ${apt.service} (${apt.name})\r\n` +
          `LOCATION:${apt.address}\r\n` +
          `DESCRIPTION:רכב: ${apt.car} [${apt.plate}], טל: ${apt.phone}\r\n` +
          "END:VEVENT"
        );
      });

      const ics = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Yaron HaMavregon//All//HE\r\n" + events.join("\r\n") + "\r\nEND:VCALENDAR";
      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.setAttribute('download', `all-appointments-${new Date().toISOString().slice(0,10)}.ics`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    // Calculator Category & Estimate Logic
    let calcCategory = 'mini';
    function setCalcCategory(cat, btn) {
      calcCategory = cat;
      document.querySelectorAll('.calc-cat-btn').forEach(b => {
        b.classList.remove('border-amber-500', 'bg-amber-500/20', 'text-amber-300');
        b.classList.add('border-slate-700', 'bg-slate-800/80', 'text-slate-300');
      });
      btn.classList.add('border-amber-500', 'bg-amber-500/20', 'text-amber-300');
      btn.classList.remove('border-slate-700', 'bg-slate-800/80', 'text-slate-300');
      updateLiveEstimate();
    }

    function updateLiveEstimate() {
      let baseOil = 550;
      if (calcCategory === 'suv') baseOil = 650;
      if (calcCategory === 'large') baseOil = 790;

      const oilElem = document.getElementById('priceOilDisplay');
      if (oilElem) oilElem.textContent = '₪' + baseOil;

      let total = 0;
      if (document.getElementById('calcOil')?.checked) total += baseOil;
      if (document.getElementById('calcAirFilter')?.checked) total += (calcCategory === 'large' ? 240 : 180);
      if (document.getElementById('calcTest')?.checked) total += 380;
      if (document.getElementById('calcBrakes')?.checked) total += (calcCategory === 'large' ? 490 : 390);

      const totalElem = document.getElementById('calcTotalPrice');
      if (totalElem) {
        totalElem.textContent = '₪' + (total > 0 ? total : 0);
      }
    }

    function bookWithCalculatedPrice() {
      switchTab('booking');
      const select = document.getElementById('bookingService');
      if (select) {
        if (document.getElementById('calcTest')?.checked && document.getElementById('calcOil')?.checked) {
          select.value = "חבילה משולבת: טיפול שנתי + טסט במכה אחת";
        } else if (document.getElementById('calcTest')?.checked) {
          select.value = "הכנה לטסט והעברת טסט עד הבית";
        } else {
          select.value = "טיפול תקופתי במוסך כולל איסוף והחזרת הרכב";
        }
      }
      const notes = document.getElementById('bookingNotes');
      if (notes) {
        const total = document.getElementById('calcTotalPrice').textContent;
        notes.value = `נבחר במחשבון עלות: קטגוריה ${calcCategory}, מחיר משוער: ${total}`;
      }
    }

    // Admin Table Rendering and Filtering
    function renderAdminAppointments(list = appointments) {
      const tbody = document.getElementById('appointmentsTableBody');
      if (!tbody) return;

      if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="p-8 text-center text-slate-400">לא נמצאו תורים במערכת.</td></tr>`;
        return;
      }

      tbody.innerHTML = list.map(apt => `
        <tr class="hover:bg-slate-50 transition">
          <td class="p-3.5">
            <div class="font-bold text-slate-900">${apt.name}</div>
            <div class="text-slate-500 text-[11px]">${apt.phone} | ${apt.email}</div>
          </td>
          <td class="p-3.5">
            <span class="font-semibold text-slate-800">${apt.service}</span>
            ${apt.notes ? `<div class="text-[10px] text-slate-400 truncate max-w-xs">הערה: ${apt.notes}</div>` : ''}
          </td>
          <td class="p-3.5">
            <span class="bg-amber-100 text-amber-900 font-mono px-2 py-0.5 rounded text-[11px] font-bold">${apt.plate}</span>
            <div class="text-[11px] text-slate-500">${apt.car}</div>
          </td>
          <td class="p-3.5 font-medium text-slate-700">
            <div>${apt.date}</div>
            <div class="text-[10px] text-slate-400">${apt.timeSlot}</div>
          </td>
          <td class="p-3.5 text-slate-600 max-w-xs truncate" title="${apt.address}">
            ${apt.address}
          </td>
          <td class="p-3.5">
            <span class="inline-block px-2.5 py-1 rounded-full text-[11px] font-bold ${
              apt.status === 'מאושר' ? 'bg-emerald-100 text-emerald-800' :
              apt.status === 'בטיפול' ? 'bg-sky-100 text-sky-800' : 'bg-slate-100 text-slate-700'
            }">
              ${apt.status}
            </span>
          </td>
          <td class="p-3.5 text-center">
            <div class="flex items-center justify-center gap-1.5">
              <button onclick="downloadICS(appointments.find(a => a.id === '${apt.id}'))" class="p-1.5 text-slate-600 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition" title="הורד זימון יומן .ics">
                <i class="fa-solid fa-calendar-plus"></i>
              </button>
              <a href="https://wa.me/972${apt.phone.replace(/[^0-9]/g,'')}?text=שלום%20${encodeURIComponent(apt.name)},%20כאן%20ירון%20המברגון%20לגבי%20הטיפול%20לרכב%20${encodeURIComponent(apt.plate)}" target="_blank" class="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition" title="שלח וואטסאפ ללקוח">
                <i class="fa-brands fa-whatsapp"></i>
              </a>
              <button onclick="deleteAppointment('${apt.id}')" class="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg transition" title="מחק תור">
                <i class="fa-solid fa-trash-can"></i>
              </button>
            </div>
          </td>
        </tr>
      `).join('');
    }

    function filterAdminAppointments() {
      const q = document.getElementById('adminSearchInput').value.toLowerCase();
      const filtered = appointments.filter(apt => 
        apt.name.toLowerCase().includes(q) ||
        apt.plate.toLowerCase().includes(q) ||
        apt.service.toLowerCase().includes(q) ||
        apt.car.toLowerCase().includes(q)
      );
      renderAdminAppointments(filtered);
    }

    function deleteAppointment(id) {
      appointments = appointments.filter(a => a.id !== id);
      renderAdminAppointments();
      updateAdminStats();
    }

    function updateAdminStats() {
      document.getElementById('statTotalAppointments').textContent = appointments.length;
      document.getElementById('statTests').textContent = appointments.filter(a => a.service.includes('טסט')).length;
      document.getElementById('statService').textContent = appointments.filter(a => a.service.includes('תקופתי') || a.service.includes('משולבת')).length;
      document.getElementById('statMobile').textContent = appointments.filter(a => a.service.includes('בית') || a.service.includes('מצבר')).length;
    }

    function resetMockData() {
      appointments = [
        {
          id: "APT-1001",
          service: "טיפול תקופתי במוסך כולל איסוף והחזרת הרכב",
          plate: "452-98-301",
          car: "מאזדה CX-5 (2020)",
          date: "2026-09-17",
          timeSlot: "07:30 - 09:30",
          address: "העצמאות 44, כפר סבא",
          name: "יוסי ברק",
          phone: "052-4455667",
          email: "yossi.b@example.com",
          notes: "רעש קל בבלימה איטית",
          status: "מאושר"
        },
        {
          id: "APT-1002",
          service: "הכנה לטסט והעברת טסט עד הבית",
          plate: "78-112-90",
          car: "יונדאי i20 (2018)",
          date: "2026-09-18",
          timeSlot: "09:30 - 12:00",
          address: "סוקולוב 15, הרצליה",
          name: "שירה כהן",
          phone: "054-9988112",
          email: "shira.c@example.com",
          notes: "טסט פג תוקף ב-25 לחודש",
          status: "בטיפול"
        }
      ];
      renderAdminAppointments();
      updateAdminStats();
    }
