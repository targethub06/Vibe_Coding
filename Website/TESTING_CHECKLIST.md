# ✅ CivicConnect - Testing Checklist

## Pre-Installation Checks
- [ ] Node.js installed (v14+)
- [ ] MySQL installed and running
- [ ] Modern browser (Chrome/Edge/Firefox)
- [ ] Port 3000 available

## Installation Steps
- [ ] Database created successfully
- [ ] Backend dependencies installed (`npm install`)
- [ ] `.env` file configured with MySQL password
- [ ] Server starts without errors
- [ ] Database connection successful

## Citizen Portal Testing

### Registration & Authentication
- [ ] Open http://localhost:3000
- [ ] Click "Register" button
- [ ] Fill registration form with valid data
- [ ] Submit registration
- [ ] Verify success message
- [ ] Logout
- [ ] Login with registered credentials
- [ ] Verify user profile shows in header

### Report Submission
- [ ] Click "Report an Issue" or scroll to form
- [ ] Select category from dropdown
- [ ] Enter issue title
- [ ] Enter detailed description
- [ ] Click voice input button (🎤) and speak
- [ ] Verify voice input appears in description
- [ ] Upload 1-3 photos (drag & drop or click)
- [ ] Verify photo previews appear
- [ ] Click "Use Current Location"
- [ ] Verify location is captured
- [ ] OR click "Select on Map"
- [ ] Click on map to select location
- [ ] Verify location address appears
- [ ] Enter contact phone (optional)
- [ ] Submit report
- [ ] Verify success message with Report ID
- [ ] Note the Report ID for tracking

### AI Chatbot
- [ ] Verify chatbot panel is visible
- [ ] Click a category quick button (e.g., "🕳️ Pothole")
- [ ] Verify bot responds with category-specific prompt
- [ ] Verify form category is auto-selected
- [ ] Type a message in chat input
- [ ] Click Send or press Enter
- [ ] Verify bot responds
- [ ] Click microphone icon in chatbot
- [ ] Speak in selected language
- [ ] Verify voice is transcribed
- [ ] Change language dropdown
- [ ] Test voice input in different language
- [ ] Click minimize button (−) to collapse chatbot
- [ ] Click maximize button (+) to expand

### My Reports
- [ ] Click "My Reports" in navigation
- [ ] Verify your submitted reports appear
- [ ] Check report cards show correct information
- [ ] Click on a report card
- [ ] Verify modal opens with full details
- [ ] Check timeline is visible
- [ ] Close modal
- [ ] Filter by status (Pending/In Progress/Resolved)
- [ ] Verify filtering works

### Track Status
- [ ] Click "Track Status" in navigation
- [ ] Enter a Report ID (e.g., RPT-2026-001)
- [ ] Click "Track" button
- [ ] Verify report details appear
- [ ] Check timeline shows status history
- [ ] Verify current status is highlighted

## Officer Portal Testing

### Office Login
- [ ] Open http://localhost:3000/office-login.html
- [ ] Select "Roads & Infrastructure" department
- [ ] Enter Employee ID: EMP-ROADS-001
- [ ] Enter Password: password123
- [ ] Click "Sign In"
- [ ] Verify redirect to dashboard

### Dashboard Overview
- [ ] Verify statistics cards show numbers
- [ ] Check Pending, In Progress, Resolved, Total counts
- [ ] Verify recent reports table appears
- [ ] Check officer name and department in sidebar
- [ ] Verify navigation menu items

### View Reports
- [ ] Click "Reports" in sidebar
- [ ] Verify all department reports appear
- [ ] Check table shows: ID, Category, Title, Priority, Status, Date
- [ ] Click "View" button on a report
- [ ] Verify modal opens with full details
- [ ] Check photos are displayed
- [ ] Check location information
- [ ] Close modal

### Update Status
- [ ] Click "Pending" in sidebar
- [ ] Find a pending report
- [ ] Click "Start" button
- [ ] Verify success message
- [ ] Verify status changes to "In Progress"
- [ ] Click "In Progress" in sidebar
- [ ] Verify report now appears here

### Resolve Report
- [ ] In "In Progress" section
- [ ] Click "Resolve" button on a report
- [ ] Resolution modal opens
- [ ] Enter resolution notes
- [ ] Upload an after-photo
- [ ] Verify photo preview appears
- [ ] Click "Submit Resolution"
- [ ] Verify success message
- [ ] Check report moves to "Resolved" section
- [ ] View resolved report details
- [ ] Verify resolution notes and after-photo appear

### Search & Filter
- [ ] In "Reports" section
- [ ] Use search box to search by Report ID
- [ ] Verify search results
- [ ] Clear search
- [ ] Filter by category (e.g., "Pothole")
- [ ] Verify filtered results
- [ ] Filter by priority (e.g., "High")
- [ ] Verify filtered results
- [ ] Click refresh button (🔄)
- [ ] Verify data reloads

### Logout
- [ ] Click "Logout" button in sidebar
- [ ] Verify redirect to login page
- [ ] Verify cannot access dashboard without login

## Cross-Department Testing
- [ ] Login as different departments
- [ ] Electricity: EMP-ELEC-001 / password123
- [ ] Water: EMP-WATER-001 / password123
- [ ] Verify each sees only their department's reports
- [ ] Create reports in different categories as citizen
- [ ] Verify auto-routing to correct departments

## Browser Compatibility
- [ ] Test in Chrome/Edge (full features)
- [ ] Test in Firefox (full features)
- [ ] Test in Safari (limited voice)
- [ ] Test responsive design (resize window)
- [ ] Test on mobile browser (if available)

## Voice Input Testing
- [ ] Test English voice input
- [ ] Test Hindi voice input (if speaker available)
- [ ] Test other language voice input
- [ ] Verify language selector changes recognition
- [ ] Test voice in chatbot
- [ ] Test voice in description field

## Map Testing
- [ ] Click "Use Current Location"
- [ ] Allow location permission
- [ ] Verify location captured
- [ ] Click "Select on Map"
- [ ] Verify map loads
- [ ] Click different locations on map
- [ ] Verify marker moves
- [ ] Drag marker to new location
- [ ] Verify address updates
- [ ] Clear location
- [ ] Verify location removed

## File Upload Testing
- [ ] Upload single image
- [ ] Upload multiple images (3-5)
- [ ] Try uploading non-image file (should fail)
- [ ] Try uploading very large file >5MB (should fail)
- [ ] Drag and drop images
- [ ] Remove uploaded image
- [ ] Verify preview updates

## Error Handling
- [ ] Try registering with existing email
- [ ] Try logging in with wrong password
- [ ] Try submitting report without required fields
- [ ] Try submitting report without location
- [ ] Try accessing dashboard without login
- [ ] Try invalid Report ID in tracking

## Performance Testing
- [ ] Create 10+ reports
- [ ] Check dashboard loads quickly
- [ ] Check filtering is responsive
- [ ] Check search is fast
- [ ] Check map loads smoothly

## Data Persistence
- [ ] Create a report
- [ ] Logout and login again
- [ ] Verify report still exists
- [ ] Update report status as officer
- [ ] Logout and login again
- [ ] Verify status update persisted

## Timeline Testing
- [ ] Create new report (Pending)
- [ ] Login as officer
- [ ] Update to In Progress
- [ ] Add note
- [ ] Resolve with notes
- [ ] View report as citizen
- [ ] Verify timeline shows all 3 statuses
- [ ] Verify notes appear
- [ ] Verify timestamps are correct

## Resolution Verification
- [ ] Create report with before-photo
- [ ] Resolve as officer with after-photo
- [ ] View as citizen
- [ ] Verify both photos visible
- [ ] Verify resolution notes visible
- [ ] Verify resolved timestamp

## Statistics Testing
- [ ] Check hero section statistics
- [ ] Create new reports
- [ ] Refresh page
- [ ] Verify statistics update
- [ ] Check dashboard statistics
- [ ] Resolve some reports
- [ ] Verify resolution count increases

## Security Testing
- [ ] Try accessing API without token
- [ ] Try accessing other user's reports
- [ ] Try updating report from wrong department
- [ ] Verify proper error messages

## Final Checks
- [ ] All features working
- [ ] No console errors
- [ ] No broken images
- [ ] All links working
- [ ] Responsive on different screen sizes
- [ ] Professional appearance
- [ ] Fast loading times
- [ ] Smooth animations

## Bonus Features to Test
- [ ] Toast notifications appear and disappear
- [ ] Modals open and close properly
- [ ] Hover effects on buttons
- [ ] Smooth scrolling
- [ ] Form validation messages
- [ ] Loading states on buttons
- [ ] Auto-fill from chatbot
- [ ] Category icons display correctly
- [ ] Status badges color-coded
- [ ] Priority badges visible

---

## Testing Summary

**Total Tests**: 150+

**Critical Features**: 30+

**Pass Criteria**: All core features working, no critical errors

**Recommended Testing Time**: 30-45 minutes for full testing

---

## Issue Reporting Template

If you find any issues during testing:

```
Issue: [Brief description]
Steps to Reproduce:
1. 
2. 
3. 
Expected: [What should happen]
Actual: [What actually happened]
Browser: [Chrome/Firefox/etc.]
Console Errors: [Any errors in browser console]
```

---

**Happy Testing! 🎉**
