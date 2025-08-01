document.addEventListener("DOMContentLoaded", () => {
    let currentMonth = 4; // May (0-based index)
    let currentYear = 2025;

    const calendarGrid = document.getElementById("calendar-grid");
    const daysOfWeekContainer = document.getElementById("days-of-week");
    const reminderForm = document.getElementById("reminder-form");
    const reminderList = document.getElementById("reminder-list");
    const calendarSection = document.getElementById("calendar");

    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    // Add navigation arrows and title
    const navigationContainer = document.createElement("div");
    navigationContainer.classList.add("calendar-navigation");

    const prevButton = document.createElement("button");
    prevButton.textContent = "<";
    prevButton.classList.add("nav-arrow");
    navigationContainer.appendChild(prevButton);

    const monthYearHeader = document.createElement("h3");
    monthYearHeader.classList.add("calendar-title");
    navigationContainer.appendChild(monthYearHeader);

    const nextButton = document.createElement("button");
    nextButton.textContent = ">";
    nextButton.classList.add("nav-arrow");
    navigationContainer.appendChild(nextButton);

    calendarSection.insertBefore(navigationContainer, daysOfWeekContainer);

    // Function to render the days of the week
    function renderDaysOfWeek() {
        daysOfWeekContainer.innerHTML = ""; // Clear existing days
        dayNames.forEach(day => {
            const dayHeader = document.createElement("div");
            dayHeader.textContent = day;
            daysOfWeekContainer.appendChild(dayHeader);
        });
    }

    // Function to render the calendar for a specific month and year
    function renderCalendar(month, year) {
        monthYearHeader.textContent = `${monthNames[month]} ${year}`;
        calendarGrid.innerHTML = ""; // Clear the calendar grid

        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const firstDayOfMonth = new Date(year, month, 1).getDay();

        for (let i = 0; i < firstDayOfMonth; i++) {
            const emptyCell = document.createElement("div");
            emptyCell.classList.add("empty-cell");
            calendarGrid.appendChild(emptyCell);
        }

        const dayCells = [];
        for (let day = 1; day <= daysInMonth; day++) {
            const dayCell = document.createElement("div");
            dayCell.textContent = day;
            dayCell.dataset.date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            calendarGrid.appendChild(dayCell);
            dayCells.push(dayCell);
        }

        // Highlight dates with reminders
        const reminders = JSON.parse(localStorage.getItem("reminders")) || [];
        reminders.forEach(reminder => {
            const dateCell = dayCells.find(cell => cell.dataset.date === reminder.date);
            if (dateCell) {
                dateCell.classList.add("event-date");
            }
        });

        // Add click event to show reminders for a specific date
        dayCells.forEach(dayCell => {
            dayCell.addEventListener("click", () => {
                const selectedDate = dayCell.dataset.date;
                const modalDate = document.getElementById("modal-date");
                const modalEventList = document.getElementById("modal-event-list");
                const modal = document.getElementById("event-modal");

                modalDate.textContent = selectedDate;
                modalEventList.innerHTML = "";

                const eventsForDate = reminders.filter(reminder => reminder.date === selectedDate);
                if (eventsForDate.length > 0) {
                    eventsForDate.forEach(event => {
                        const eventItem = document.createElement("li");
                        eventItem.textContent = event.title;
                        modalEventList.appendChild(eventItem);
                    });
                } else {
                    const noEventItem = document.createElement("li");
                    noEventItem.textContent = "No events for this date.";
                    modalEventList.appendChild(noEventItem);
                }

                modal.style.display = "block";
            });
        });
    }

    // Event listeners for navigation arrows
    prevButton.addEventListener("click", () => {
        currentMonth--;
        if (currentMonth < 0) {
            currentMonth = 11;
            currentYear--;
        }
        renderDaysOfWeek();
        renderCalendar(currentMonth, currentYear);
    });

    nextButton.addEventListener("click", () => {
        currentMonth++;
        if (currentMonth > 11) {
            currentMonth = 0;
            currentYear++;
        }
        renderDaysOfWeek();
        renderCalendar(currentMonth, currentYear);
    });

    // Initial rendering of the calendar
    renderDaysOfWeek();
    renderCalendar(currentMonth, currentYear);

    // Close modal functionality
    const closeModal = document.getElementById("close-modal");
    closeModal.addEventListener("click", () => {
        const modal = document.getElementById("event-modal");
        modal.style.display = "none";
    });

    window.addEventListener("click", (event) => {
        const modal = document.getElementById("event-modal");
        if (event.target === modal) {
            modal.style.display = "none";
        }
    });

    const editModal = document.getElementById("edit-modal");
    const closeEditModal = document.getElementById("close-edit-modal");
    const editReminderForm = document.getElementById("edit-reminder-form");
    let editIndex = null; // To track the reminder being edited

    // Function to render reminders
    function renderReminders() {
        reminderList.innerHTML = ""; // Clear the list
        const reminders = JSON.parse(localStorage.getItem("reminders")) || [];

        reminders.forEach((reminder, index) => {
            const reminderItem = document.createElement("li");
            reminderItem.textContent = `${reminder.date}: ${reminder.title}`;

            // Add Edit button
            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.classList.add("edit-btn");
            editButton.addEventListener("click", () => openEditModal(index));

            // Add Delete button
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.classList.add("delete-btn");
            deleteButton.addEventListener("click", () => deleteReminder(index));

            const buttonContainer = document.createElement("div");
            buttonContainer.appendChild(editButton);
            buttonContainer.appendChild(deleteButton);

            reminderItem.appendChild(buttonContainer);
            reminderList.appendChild(reminderItem);
        });
    }

    // Function to open the edit modal
    function openEditModal(index) {
        const reminders = JSON.parse(localStorage.getItem("reminders")) || [];
        const reminder = reminders[index];

        // Populate the modal with the reminder details
        document.getElementById("edit-event-title").value = reminder.title;
        document.getElementById("edit-event-date").value = reminder.date;

        editIndex = index; // Track the index of the reminder being edited
        editModal.style.display = "block";
    }

    // Function to save changes to the reminder
    editReminderForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const title = document.getElementById("edit-event-title").value;
        const date = document.getElementById("edit-event-date").value;

        if (title && date && editIndex !== null) {
            const reminders = JSON.parse(localStorage.getItem("reminders")) || [];
            reminders[editIndex] = { title, date }; // Update the reminder
            localStorage.setItem("reminders", JSON.stringify(reminders));

            renderReminders();
            editModal.style.display = "none"; // Close the modal
        }
    });

    // Function to delete a reminder
    function deleteReminder(index) {
        const reminders = JSON.parse(localStorage.getItem("reminders")) || [];
        const deletedReminder = reminders[index]; // Get the reminder being deleted
        reminders.splice(index, 1); // Remove the reminder
        localStorage.setItem("reminders", JSON.stringify(reminders));
        renderReminders();

        // Remove highlight from the corresponding date in the calendar
        if (deletedReminder) {
            const dateCell = document.querySelector(`[data-date="${deletedReminder.date}"]`);
            if (dateCell) {
                // Check if there are any remaining reminders for this date
                const remainingReminders = reminders.filter(reminder => reminder.date === deletedReminder.date);
                if (remainingReminders.length === 0) {
                    dateCell.classList.remove("event-date");
                }
            }
        }
    }

    // Close the edit modal when the close button is clicked
    closeEditModal.addEventListener("click", () => {
        editModal.style.display = "none";
    });

    // Close the edit modal when clicking outside the modal content
    window.addEventListener("click", (event) => {
        if (event.target === editModal) {
            editModal.style.display = "none";
        }
    });

    // Handle adding reminders
    reminderForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const title = document.getElementById("event-title").value;
        const date = document.getElementById("event-date").value;

        if (title && date) {
            const newReminder = { title, date };
            const reminders = JSON.parse(localStorage.getItem("reminders")) || [];
            reminders.push(newReminder);
            localStorage.setItem("reminders", JSON.stringify(reminders));

            renderReminders();

            // Highlight the corresponding date cell
            const dateCell = document.querySelector(`[data-date="${date}"]`);
            if (dateCell) {
                dateCell.classList.add("event-date"); // Add highlight class
            }

            reminderForm.reset();
        }
    });

    // Initial rendering of reminders
    renderReminders();
});
