// Common functions

// Semester selection form submission
function handleSemesterSubmit(e) {
    e.preventDefault();
    const semester = document.getElementById('semester').value;
    if (semester) {
        localStorage.setItem('selectedSemester', semester);
        window.location.href = 'login.html';
    }
}

// Login form submission
function handleLoginSubmit(e) {
    e.preventDefault();
    const rollNumber = document.getElementById('rollNumber').value;
    const dob = document.getElementById('dob').value;
    if (rollNumber && dob) {
        alert(`Login successful!\nRoll Number: ${rollNumber}\nDate of Birth: ${dob}\nSemester: ${localStorage.getItem('selectedSemester') || 'Not selected'}`);
        window.location.href = 'materials.html';
    }
}

// Mock subjects data
const subjectsData = {
    1: [
        { name: 'Mathematics I', code: 'MATH101' },
        { name: 'Physics I', code: 'PHY101' },
        { name: 'Chemistry I', code: 'CHEM101' },
        { name: 'Engineering Drawing', code: 'ED101' }
    ],
    2: [
        { name: 'Mathematics II', code: 'MATH102' },
        { name: 'Physics II', code: 'PHY102' },
        { name: 'Chemistry II', code: 'CHEM102' },
        { name: 'Programming Fundamentals', code: 'CS101' }
    ],
    3: [
        { name: 'Data Structures', code: 'CS201' },
        { name: 'Discrete Mathematics', code: 'MATH201' },
        { name: 'Digital Electronics', code: 'ECE201' },
        { name: 'Object Oriented Programming', code: 'CS202' }
    ],
    4: [
        { name: 'Algorithms', code: 'CS301' },
        { name: 'Database Management', code: 'CS302' },
        { name: 'Operating Systems', code: 'CS303' },
        { name: 'Computer Networks', code: 'CS304' }
    ],
    5: [
        { name: 'Software Engineering', code: 'CS401' },
        { name: 'Web Technologies', code: 'CS402' },
        { name: 'Machine Learning', code: 'CS403' },
        { name: 'Compiler Design', code: 'CS404' }
    ],
    6: [
        { name: 'Artificial Intelligence', code: 'CS501' },
        { name: 'Cloud Computing', code: 'CS502' },
        { name: 'Cyber Security', code: 'CS503' },
        { name: 'Mobile Computing', code: 'CS504' }
    ],
    7: [
        { name: 'Big Data Analytics', code: 'CS601' },
        { name: 'Internet of Things', code: 'CS602' },
        { name: 'Blockchain Technology', code: 'CS603' },
        { name: 'Project Management', code: 'MGMT601' }
    ],
    8: [
        { name: 'Advanced Topics in CS', code: 'CS701' },
        { name: 'Capstone Project', code: 'CS702' },
        { name: 'Internship', code: 'INT701' },
        { name: 'Elective Course', code: 'ELEC701' }
    ]
};

// Load subjects for dashboard materials tab
function loadSubjects() {
    const semester = localStorage.getItem('selectedSemester') || '1';
    const semesterDisplays = document.querySelectorAll('#semesterDisplay');
    semesterDisplays.forEach(display => {
        display.textContent = semester;
    });

    const subjects = subjectsData[semester] || [];
    const container = document.getElementById('subjectsContainer');

    if (container) {
        container.innerHTML = ''; // Clear existing content
        subjects.forEach(subject => {
            const card = document.createElement('div');
            card.className = 'col-md-6 col-lg-4 mb-4';
            card.innerHTML = `
                <div class="card h-100">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${subject.name}</h5>
                        <p class="card-text text-muted">${subject.code}</p>
                        <div class="mt-auto">
                            <button class="btn btn-custom w-100" onclick="downloadMaterial('${subject.name}')">
                                <i class="fas fa-download me-2"></i>Download
                            </button>
                        </div>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    }
}

// Mock download function
function downloadMaterial(subjectName) {
    alert(`Downloading materials for ${subjectName}... (Mock download)`);
}

// Initialize page-specific scripts
document.addEventListener('DOMContentLoaded', function () {
    // Index page: redirect after 3 seconds
    if (document.getElementById('index-body')) {
        setTimeout(() => {
            window.location.href = 'semester.html';
        }, 3000);
    }

    // Semester page: form submission
    const semesterForm = document.getElementById('semesterForm');
    if (semesterForm) {
        semesterForm.addEventListener('submit', handleSemesterSubmit);
    }

    // Login page: form submission
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLoginSubmit);
    }

    // Materials page: load subjects
    if (document.getElementById('subjectsContainer')) {
        loadSubjects();
    }
});
