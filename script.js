// Knowledge Base: Grading Rules
const GRADING_RULES = [
    { min: 90, max: 100, grade: 'A', class: 'grade-A' },
    { min: 80, max: 89, grade: 'B', class: 'grade-B' },
    { min: 70, max: 79, grade: 'C', class: 'grade-C' },
    { min: 60, max: 69, grade: 'D', class: 'grade-D' },
    { min: 0, max: 59, grade: 'F', class: 'grade-F' }
];

// State Management
let studentData = JSON.parse(localStorage.getItem('studentData')) || [];

// DOM Elements
const form = document.getElementById('marks-form');
const subjectNameInput = document.getElementById('subject-name');
const subjectMarkInput = document.getElementById('subject-mark');
const subjectsContainer = document.getElementById('subjects-container');
const avgScoreEl = document.getElementById('avg-score');
const overallGradeEl = document.getElementById('overall-grade');
const expertRecommendationEl = document.getElementById('expert-recommendation');
const clearDataBtn = document.getElementById('clear-data-btn');

// Report Modal Elements
const generateReportBtn = document.getElementById('generate-report-btn');
const reportModal = document.getElementById('report-modal');
const closeModalBtn = document.getElementById('close-modal-btn');
const printReportBtn = document.getElementById('print-report-btn');
const reportTableBody = document.getElementById('report-table-body');
const reportAvg = document.getElementById('report-avg');
const reportGrade = document.getElementById('report-grade');
const reportRemarks = document.getElementById('report-remarks');
const reportDate = document.getElementById('report-date');

// Inference Engine: Calculate Grade from Mark
function calculateGrade(mark) {
    return GRADING_RULES.find(rule => mark >= rule.min && mark <= rule.max) || GRADING_RULES[4];
}

// Inference Engine: Generate Expert Recommendations
function generateExpertInsight(avg, data) {
    if (data.length === 0) return "Waiting for data input. Please add subjects and marks to receive an evaluation.";

    let insight = "";
    
    // Evaluate overall performance
    if (avg >= 90) {
        insight = "Exceptional performance! The student demonstrates outstanding mastery across subjects. Maintain this level of excellence. ";
    } else if (avg >= 80) {
        insight = "Strong performance. The student has a solid grasp of the curriculum. Focus on areas near the lower threshold to push for top-tier results. ";
    } else if (avg >= 70) {
        insight = "Average performance. The student meets basic expectations but shows significant room for improvement. Consistent study habits are recommended. ";
    } else if (avg >= 60) {
        insight = "Below average performance. The student is struggling to meet expectations. Immediate intervention and tutoring may be required. ";
    } else {
        insight = "Critical concern. The student is currently failing overall. A comprehensive academic recovery plan is strongly advised. ";
    }

    // Specific subject insights
    const failingSubjects = data.filter(s => s.mark < 60);
    const excellentSubjects = data.filter(s => s.mark >= 90);

    if (failingSubjects.length > 0) {
        insight += `<br><br><strong>Critical Areas:</strong> Needs urgent attention in: ${failingSubjects.map(s => s.name).join(', ')}.`;
    }

    if (excellentSubjects.length > 0) {
        insight += `<br><br><strong>Strengths:</strong> Showing exceptional aptitude in: ${excellentSubjects.map(s => s.name).join(', ')}.`;
    }

    return insight;
}

// UI Rendering
function updateUI() {
    // Render Subject List
    subjectsContainer.innerHTML = '';
    
    if (studentData.length === 0) {
        subjectsContainer.innerHTML = '<div class="empty-state">No subjects added yet.</div>';
        avgScoreEl.textContent = '--';
        overallGradeEl.textContent = '--';
        overallGradeEl.className = 'stat-value';
        expertRecommendationEl.innerHTML = 'Waiting for data input...';
        return;
    }

    let totalMarks = 0;

    studentData.forEach((subject, index) => {
        totalMarks += subject.mark;
        const gradeInfo = calculateGrade(subject.mark);
        
        const item = document.createElement('div');
        item.className = 'subject-item';
        item.innerHTML = `
            <div class="subject-info">
                <span class="subject-name">${subject.name}</span>
                <span class="subject-score">Score: ${subject.mark}/100</span>
            </div>
            <div style="display: flex; align-items: center; gap: 1rem;">
                <span class="subject-grade ${gradeInfo.class}">${gradeInfo.grade}</span>
                <button class="delete-btn" onclick="deleteSubject(${index})" title="Remove Subject">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path>
                    </svg>
                </button>
            </div>
        `;
        subjectsContainer.appendChild(item);
    });

    // Calculate overall stats
    const avgScore = (totalMarks / studentData.length).toFixed(1);
    const overallGradeInfo = calculateGrade(Math.round(avgScore));

    avgScoreEl.textContent = avgScore;
    overallGradeEl.textContent = overallGradeInfo.grade;
    overallGradeEl.className = `stat-value ${overallGradeInfo.class}`;

    // Update Insights
    expertRecommendationEl.innerHTML = generateExpertInsight(parseFloat(avgScore), studentData);
}

// Event Listeners
form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = subjectNameInput.value.trim();
    const mark = parseInt(subjectMarkInput.value);

    if (name && mark >= 0 && mark <= 100) {
        studentData.push({ name, mark });
        localStorage.setItem('studentData', JSON.stringify(studentData));
        
        // Reset form
        subjectNameInput.value = '';
        subjectMarkInput.value = '';
        subjectNameInput.focus();

        updateUI();
    }
});

clearDataBtn.addEventListener('click', () => {
    if(confirm('Are you sure you want to clear all student data?')) {
        studentData = [];
        localStorage.removeItem('studentData');
        updateUI();
    }
});

// Report Modal Logic
function openReportModal() {
    if (studentData.length === 0) {
        alert("Please add at least one subject before generating a report card.");
        return;
    }
    
    // Populate Date
    const today = new Date();
    reportDate.textContent = `Date: ${today.toLocaleDateString()}`;

    // Populate Table
    reportTableBody.innerHTML = '';
    let totalMarks = 0;
    
    studentData.forEach(subject => {
        totalMarks += subject.mark;
        const gradeInfo = calculateGrade(subject.mark);
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${subject.name}</td>
            <td>${subject.mark}</td>
            <td style="font-weight: bold; color: var(--text-main);">${gradeInfo.grade}</td>
        `;
        reportTableBody.appendChild(row);
    });

    // Populate Summary
    const avgScore = (totalMarks / studentData.length).toFixed(1);
    const overallGradeInfo = calculateGrade(Math.round(avgScore));
    
    reportAvg.textContent = avgScore;
    reportGrade.textContent = overallGradeInfo.grade;
    reportGrade.className = overallGradeInfo.class;
    
    // Populate Remarks
    reportRemarks.innerHTML = generateExpertInsight(parseFloat(avgScore), studentData);

    // Show Modal
    reportModal.classList.remove('hidden');
}

function closeReportModal() {
    reportModal.classList.add('hidden');
}

generateReportBtn.addEventListener('click', openReportModal);
closeModalBtn.addEventListener('click', closeReportModal);

// Close modal when clicking outside of it
reportModal.addEventListener('click', (e) => {
    if (e.target === reportModal) {
        closeReportModal();
    }
});

printReportBtn.addEventListener('click', () => {
    window.print();
});

// Global function for inline onclick handler
window.deleteSubject = function(index) {
    studentData.splice(index, 1);
    localStorage.setItem('studentData', JSON.stringify(studentData));
    updateUI();
};

// Initial Render
updateUI();
