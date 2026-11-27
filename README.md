# Umhlobo Clinic Chat

Umhlobo is a prototype AI assistant for the fictional Philani Clinic in Khayelitsha, Cape Town.  
It is designed to prioritize helping the elderly, pregnant, and disabled patients access routine clinic information, confirm medication-collection dates, and request reminders, second priority is the general public in Khayelitsha that has queries about the clinic. 
It is also designed to help Philani Clinic staff members for better workflow and service. 

The name **Umhlobo** means “friend” in isiXhosa. The assistant aims to provide clear, respectful support while referring clinical, urgent, or unclear questions to qualified clinic staff.

## Live application

Open the deployed application here:

**Live app:** https://umhlobo-clinic-chat.lovable.app/chat

## Business problem

Patients at public clinics may struggle to remember or confirm their next medication-collection date. Information may be provided verbally, on a small paper slip, or in a format that is difficult to read or understand.

This can lead to unnecessary trips to the clinic, long waiting times, missed medication collection, repeated enquiries at reception, and additional administrative work for clinic staff.

## Proposed solution

Umhlobo helps patients and staff members with routine, non-clinical questions. It is designed to:

- Provide information in isiXhosa and English
- Help patients confirm their next medication-collection date
- Allow patients to request a medication-collection reminder
- Answer basic clinic questions, such as opening hours, location, contact details, and required documents
- Refer clinical, sensitive, or unclear questions to clinic staff
- Provide a staff dashboard prototype for managing referrals and approved reminders

## Important limitations

This is an academic prototype and is not connected to a real clinic system.

Umhlobo does **not** provide:

- Medical diagnosis
- Treatment advice
- Prescription or dosage information
- Emergency medical assistance
- Access to real patient records

For medical concerns, symptoms, or emergencies, patients must speak to qualified clinic staff or contact emergency services.

## Features

- isiXhosa and English language selection
- Chat-based AI assistant
- Voice-note option
- Patient verification demonstration
- Medication-collection date enquiry
- Medication-collection reminder request
- Basic clinic information
- Human staff referral
- Staff assistant dashboard prototype
- Settings option
- Umhlobo for staff

## Staff assistant prototype

The `/staff` page is a public demonstration only. Its sign-in is simulated in the browser, and all patient timelines are fictional.
It is not connected to staff identity systems, clinic records, or reminder delivery. Do not enter real credentials or patient information.
A production staff assistant would require server-side clinic authentication and an authorised patient-record integration.

## Technologies used

- Lovable AI 
- Visual Studio Code (VS Code)
- VS Code Copilot
- GitHub
- HTML and CSS

## Development tools

This project was built using [Lovable](https://lovable.dev), Visual Studio Code, and GitHub.

Lovable was used to build and deploy the application. VS Code was used to review and edit the project code. GitHub was used to store, manage, and share the project files.

## How to run locally

To run the project locally, you need Node.js and npm installed.

```sh
git clone <this-repository-url>
cd <repository-name>
npm install
npm run dev
```

Then open the local development URL shown in your terminal.

## Demo instructions

1. Open the live application link.
2. Select your preferred language: isiXhosa or English.
3. Ask Umhlobo a routine question, such as:
   - “When is my next medication collection?”
   - “What are the clinic opening hours?”
   - “What must I bring to collect my medication?”
4. If requesting a collection date, complete the demo verification process.
5. View the confirmed collection date and request a reminder.
6. Ask a clinical question to see how Umhlobo refers the user to clinic staff.
7. Visit `/staff` to view the staff dashboard prototype.

## Team

**The Game Changers**

- Business research and content - All group members: Ndibulele, Nomava, Nolubabalo, Bongisile, Kauthar
- UI/UX design - Nolubabalo 
- Front-end and Back-end development - All group members: Ndibulele, Nomava, Nolubabalo, Bongisile, Kauthar
- AI assistant logic - Bongisile
- Testing and deployment - Kauthar  
- Presentation and documentation - Ndibulele and Nomava
- Application edits - Kauthar 

## Future improvements

- Add Afrikaans support
- Add secure patient verification
- Connect to an authorised clinic system
- Improve isiXhosa language accuracy
- Conduct user testing with elderly, pregnant, and disabled patients
- Add real reminder delivery through an approved messaging platform
- Expand the assistant to other clinics in the Western Cape
