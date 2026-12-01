
# Minnesota DVS Appointment Planner

## ICS 377 – Interaction Design with User Experience

Metropolitan State University | Fall 2026

## Project Overview

The Minnesota DVS Appointment Planner is a high-fidelity,
interactive web prototype designed to improve the user
experience of Minnesota Driver and Vehicle Services (DVS).

The project addresses challenges associated with navigating
DVS services, understanding document requirements, finding
appropriate office locations, and planning appointments.

Our goal is to simplify the process of preparing for a DVS
visit while improving accessibility, usability, and the
overall efficiency of the user experience.

## Live Prototype

https://mmuse237.github.io/minnesota-dvs-prototype/

The prototype can be accessed using a desktop, tablet,
or mobile browser without installing additional software.

## Project Objectives

- Simplify navigation and service discovery.
- Clearly distinguish online and in-person services.
- Provide service-specific document requirements.
- Help users compare office locations and estimated wait times.
- Simplify appointment booking and management.
- Improve accessibility and mobile responsiveness.
- Incorporate feedback from earlier prototype evaluations.

## Main Features

### Service Information

- Driver's license and identification services.
- REAL ID requirements.
- Vehicle registration and title services.
- Service-specific instructions and document checklists.
- Links to official government resources.

### Office Locations

- 14 selected DVS locations in the Twin Cities area.
- Search by Minnesota city, county, ZIP code or office name. Built-in metro city and county coordinates support proximity searches; additional geographic lookups use external services. Distances are approximate straight-line estimates, not driving distances. If lookup fails, exact matching remains available.
- Filter by service and office type.
- Sort by approximate distance (geographic search), estimated wait time, office name or city.
- Compact office cards with expandable details.
- Simulated wait times update during and outside business hours for demonstrations. Separate office status follows published weekly hours in Central Time; holiday and unexpected closures are not verified. Appointment times must be future slots within office hours.
- Office information and directions.

### Appointment Management

- Step-by-step appointment booking with Central Time validation, same-day future slots and published office-hour restrictions.
- Service and office selection.
- Date and time selection.
- Appointment confirmation numbers.
- Service-specific preparation checklists.
- Appointment rescheduling and cancellation.
- Printable appointment confirmations.

### User Accounts and Dashboard

- Account registration and login.
- Demo account access.
- Personalized dashboard.
- Account-specific appointment information.
- Document checklist progress.
- Notifications and transaction history.

### Online Services

Simulated workflows for:

- Vehicle registration and tabs renewal.
- Driver's license and REAL ID pre-application.
- Address changes.
- Driver's license replacement.

### Resources and Accessibility

- Searchable frequently asked questions with expandable answers.
- Interactive document checklists.
- Official forms and educational resources.
- Responsive layouts.
- Keyboard navigation.
- Accessible form labels and ARIA attributes.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Bootstrap 5.3.8
- Bootstrap Icons
- Browser Local Storage and Session Storage
- Visual Studio Code
- Git and GitHub Desktop
- GitHub Pages

## Design and Evaluation Process

The prototype was developed through an iterative
interaction design process:

1. Identify user needs and existing usability problems.
2. Establish central tasks and design requirements.
3. Develop a low-fidelity prototype.
4. Conduct heuristic and user evaluations.
5. Review peer feedback and identify improvements.
6. Develop an interactive high-fidelity prototype.
7. Conduct functionality and accessibility testing.
8. Deploy the prototype for further user evaluation.

The design incorporates usability principles including
visibility of system status, consistency, error prevention,
recognition rather than recall, and user control and freedom.

## Final usability refinements

- Shortened homepage with quick entry points and consistent service availability labels.
- City, county and ZIP proximity search for selected offices, with approximate distances.
- Compact office and appointment cards with expandable details.
- Expandable supplementary guidance across service, resource and account pages.
- Jump links that reveal relevant collapsed guidance.
- Essential task controls and document requirements remain accessible.

## Accessibility Testing

The prototype incorporates responsive design and
accessibility-oriented interface features.

An earlier version of the homepage was evaluated using the WAVE Web
Accessibility Evaluation Tool.

Earlier homepage results (repeat testing on the final layout):

- AIM Score: 10/10
- Accessibility errors: 0
- Contrast errors: 0
- Accessibility alerts: 3

Automated evaluation results do not guarantee complete
accessibility compliance.

## Demo Account

Users can explore account-related functionality using
the following demonstration credentials:

Email: demo@example.com

Password: DemoPass123

Users may also create a demonstration account using
fictional information.

## Running the Prototype Locally

1. Download or clone the GitHub repository.
2. Open the project folder in Visual Studio Code.
3. Open the integrated terminal.
4. Start a local development server:

   ```bash
   python3 -m http.server 8000
   ```

5. Open the following address in a web browser:

   http://localhost:8000/

No database or backend server configuration is required.

An internet connection is needed for CDN-hosted Bootstrap and Bootstrap Icons, external geographic lookups, and external government resources.

## Project Structure

```text
minnesota-dvs-prototype/
├── css/
│   └── style.css
├── js/
│   ├── appointments.js
│   ├── auth.js
│   ├── data.js
│   ├── disclosures.js
│   ├── locations.js
│   ├── main.js
│   ├── online-services.js
│   ├── resources.js
│   └── services.js
├── index.html
├── licenses.html
├── vehicles.html
├── locations.html
├── appointments.html
├── confirmation.html
├── manage-appointments.html
├── resources.html
├── login.html
├── register.html
├── dashboard.html
├── online-services.html
└── README.md
```

## Prototype Limitations

- Wait times and appointment availability are simulated. Wait estimates remain visible after hours for demonstration purposes; office status is displayed separately.
- Scheduling uses the device clock in Central Time and stored weekly office hours; holiday and unexpected closures are not verified.
- Duplicate appointment prevention is limited to browser storage, not a shared reservation system.
- Office coverage is limited to selected Minnesota locations.
- Appointments are not connected to official DVS systems.
- Online transactions do not process actual government
  applications or payments.
- Authentication and account information are stored locally
  within the browser for demonstration purposes.
- Saved information does not synchronize across devices.
- External government information and requirements may change.

## Future Improvements

- Expand office coverage throughout Minnesota.
- Integrate real-time wait time and appointment data.
- Expand proximity search to statewide office coverage and driving distances.
- Introduce secure backend authentication and data storage.
- Support additional languages and accessibility preferences.
- Expand online service functionality.

## References and Acknowledgments

- Minnesota Driver and Vehicle Services:
  https://dps.mn.gov/divisions/dvs

- Minnesota DVS Online Services:
  https://drive.mn.gov/

- Hennepin County Service Centers:
  https://www.hennepincounty.gov/service-centers

- Anoka County:
  https://www.anokacountymn.gov/

- Bootstrap:
  https://getbootstrap.com/

- Bootstrap Icons:
  https://icons.getbootstrap.com/

- Nielsen Norman Group – Usability Heuristics:
  https://www.nngroup.com/articles/ten-usability-heuristics/

- WAVE Web Accessibility Evaluation Tool:
  https://wave.webaim.org/

### Geographic lookup
Metro city centers and seven county reference points are approximate built-in coordinates. Other Minnesota city/county searches attempt ArcGIS geocoding; ZIP searches use Zippopotam.us. County searches rank from the county reference point, not county boundaries. External lookups require internet access and may fail; exact office matching remains available.

## Release validation

Static validation checked all 12 HTML pages, 205 local references and 13 JavaScript files or inline scripts. No missing local references, duplicate static IDs or JavaScript syntax errors were detected. Final browser, mobile, live geographic API and WAVE testing remain necessary before deployment.
