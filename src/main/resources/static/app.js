const API_URL = '/api/students';

// DOM Elements
const studentForm = document.getElementById('student-form');
const studentIdInput = document.getElementById('student-id');
const nameInput = document.getElementById('name');
const emailInput = document.getElementById('email');
const ageInput = document.getElementById('age');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const formTitle = document.getElementById('form-title');
const studentList = document.getElementById('student-list');
const refreshBtn = document.getElementById('refresh-btn');

// State
let students = [];
let isEditing = false;

// Initialize
document.addEventListener('DOMContentLoaded', fetchStudents);
studentForm.addEventListener('submit', handleFormSubmit);
cancelBtn.addEventListener('click', resetForm);
refreshBtn.addEventListener('click', fetchStudents);

// Fetch all students
async function fetchStudents() {
    studentList.innerHTML = '<tr class="loading-row"><td colspan="5">Loading students...</td></tr>';
    
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Failed to fetch students');
        
        students = await response.json();
        renderStudents();
    } catch (error) {
        console.error('Error fetching students:', error);
        showToast('Failed to load students. Is the server running?', 'error');
        studentList.innerHTML = '<tr><td colspan="5" class="empty-state">Failed to load data. Please try again.</td></tr>';
    }
}

// Render students table
function renderStudents() {
    studentList.innerHTML = '';
    
    if (students.length === 0) {
        studentList.innerHTML = '<tr><td colspan="5" class="empty-state">No students found. Add one to get started!</td></tr>';
        return;
    }
    
    students.forEach(student => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${student.id}</td>
            <td style="font-weight: 500;">${student.name}</td>
            <td>${student.email}</td>
            <td>${student.age}</td>
            <td class="action-buttons">
                <button type="button" class="btn btn-edit" onclick="editStudent(${student.id})" title="Edit">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                </button>
                <button type="button" class="btn btn-danger" onclick="deleteStudent(${student.id})" title="Delete">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                </button>
            </td>
        `;
        studentList.appendChild(tr);
    });
}

// Handle Form Submission
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const studentData = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        age: parseInt(ageInput.value, 10)
    };
    
    if (isEditing) {
        await updateStudent(studentIdInput.value, studentData);
    } else {
        await createStudent(studentData);
    }
}

// Create Student
async function createStudent(studentData) {
    try {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Adding...';
        
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(studentData)
        });
        
        if (!response.ok) throw new Error('Failed to create student');
        
        showToast('Student added successfully!', 'success');
        resetForm();
        fetchStudents();
    } catch (error) {
        console.error('Error creating student:', error);
        showToast('Failed to add student.', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Add Student';
    }
}

// Update Student
async function updateStudent(id, studentData) {
    try {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Updating...';
        
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(studentData)
        });
        
        if (!response.ok) throw new Error('Failed to update student');
        
        showToast('Student updated successfully!', 'success');
        resetForm();
        fetchStudents();
    } catch (error) {
        console.error('Error updating student:', error);
        showToast('Failed to update student.', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Update Student';
    }
}

// Delete Student
window.deleteStudent = async function(id) {
    if (!confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('Failed to delete student');
        
        showToast('Student deleted successfully!', 'success');
        fetchStudents();
    } catch (error) {
        console.error('Error deleting student:', error);
        showToast('Failed to delete student.', 'error');
    }
};

// Edit Student (Populate Form)
window.editStudent = function(id) {
    const student = students.find(s => s.id === id);
    if (!student) return;
    
    isEditing = true;
    studentIdInput.value = student.id;
    nameInput.value = student.name;
    emailInput.value = student.email;
    ageInput.value = student.age;
    
    formTitle.textContent = 'Edit Student';
    submitBtn.textContent = 'Update Student';
    cancelBtn.classList.remove('hidden');
    
    // Smooth scroll to form
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
};

// Reset Form
function resetForm() {
    studentForm.reset();
    isEditing = false;
    studentIdInput.value = '';
    formTitle.textContent = 'Add New Student';
    submitBtn.textContent = 'Add Student';
    cancelBtn.classList.add('hidden');
}

// Toast Notification System
function showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    toastContainer.appendChild(toast);
    
    // Remove toast after 3 seconds
    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}
