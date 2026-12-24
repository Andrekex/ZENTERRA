/* Loopdesk App — demo workspace. Every company, person and figure here is invented. */

const SEED_IDEAS = [
  { id: 'i1', title: 'Slack notifications', description: 'Post new feedback and status changes to a Slack channel.', status: 'shipped', votes: 41 },
  { id: 'i2', title: 'Dark mode', description: 'A dark theme for the dashboard and the public board.', status: 'progress', votes: 58 },
  { id: 'i3', title: 'Export to CSV and Excel', description: 'Download feedback and ideas as a spreadsheet with all fields.', status: 'progress', votes: 33 },
  { id: 'i4', title: 'Single sign-on (SAML)', description: 'Sign in with the company identity provider; required by security teams.', status: 'planned', votes: 19 },
  { id: 'i5', title: 'Two-way Jira sync', description: 'Link an idea to a Jira ticket and keep the status in step both ways.', status: 'planned', votes: 47 },
  { id: 'i6', title: 'Mobile app', description: 'Read and sort feedback from a phone, with push notifications.', status: 'review', votes: 26 },
  { id: 'i7', title: 'Custom domain for the public board', description: 'Serve the board from feedback.yourcompany.com with your branding.', status: 'review', votes: 22 },
  { id: 'i8', title: 'Weekly digest email', description: 'A Monday email summarising new feedback, top ideas and what shipped.', status: 'shipped', votes: 30 },
  { id: 'i9', title: 'Public API and webhooks', description: 'Read and write feedback from your own tools; get a webhook on changes.', status: 'planned', votes: 24 },
  { id: 'i10', title: 'Several workspaces', description: 'Separate workspaces for each product, under one login and one bill.', status: 'review', votes: 12 },
  { id: 'i11', title: 'Comments on ideas', description: 'Discuss an idea with teammates and customers right on the card.', status: 'shipped', votes: 35 },
];

// daysAgo is turned into a date when the workspace is created, so the demo always looks current.
const SEED_FEEDBACK = [
  // Linked to ideas already
  { id: 'f1', text: 'We live in Slack. Could new feedback show up in our #product channel?', source: 'email', customer: 'Maya Chen', company: 'Copperline', mrr: 490, daysAgo: 34, ideaId: 'i1' },
  { id: 'f2', text: 'The dashboard is very bright at night. A dark theme would be lovely.', source: 'widget', customer: 'Tom Okafor', company: 'Lumen Studio', mrr: 99, daysAgo: 30, ideaId: 'i2' },
  { id: 'f3', text: 'Our designers keep asking for dark mode on the board too.', source: 'chat', customer: 'Ines Duarte', company: 'Sable Design', mrr: 199, daysAgo: 26, ideaId: 'i2' },
  { id: 'f4', text: 'I need to export all feedback to Excel for our quarterly review.', source: 'email', customer: 'Robert Lind', company: 'Orchard Analytics', mrr: 890, daysAgo: 29, ideaId: 'i3' },
  { id: 'f5', text: 'Security review: we cannot roll out to 400 seats without SAML single sign-on.', source: 'call', customer: 'Priya Nair', company: 'Vantage HR', mrr: 2400, daysAgo: 24, ideaId: 'i4' },
  { id: 'f6', text: 'When an idea moves to done in Jira it should update here automatically.', source: 'call', customer: 'Jonas Weber', company: 'Kestrel Freight', mrr: 1290, daysAgo: 22, ideaId: 'i5' },
  { id: 'f7', text: 'Engineers work in Jira tickets. A sync both ways would save me an hour a day.', source: 'email', customer: 'Alice Moreau', company: 'Nimbus Pay', mrr: 990, daysAgo: 20, ideaId: 'i5' },
  { id: 'f8', text: 'I triage feedback on the train. A mobile app for my phone would help.', source: 'widget', customer: 'Sam Patel', company: 'Upland Bikes', mrr: 99, daysAgo: 19, ideaId: 'i6' },
  { id: 'f9', text: 'Can the public board live on our own domain with our logo?', source: 'chat', customer: 'Hannah Berg', company: 'Willow Learning', mrr: 299, daysAgo: 18, ideaId: 'i7' },
  { id: 'f10', text: 'The Monday digest email is great, the team actually reads it.', source: 'email', customer: 'Luis Romero', company: 'Zephyr Travel', mrr: 199, daysAgo: 17, ideaId: 'i8' },
  { id: 'f11', text: 'We want to push feedback from our support tool through an API and get webhooks back.', source: 'call', customer: 'Grace Kim', company: 'Riverbend Logistics', mrr: 1490, daysAgo: 15, ideaId: 'i9' },
  { id: 'f12', text: 'We have two products. Separate workspaces under one login, please.', source: 'email', customer: 'Omar Haddad', company: 'Pinecrest', mrr: 590, daysAgo: 13, ideaId: 'i10' },
  { id: 'f13', text: 'Being able to comment on ideas with the team changed how we plan.', source: 'widget', customer: 'Elena Rossi', company: 'Fieldnote Labs', mrr: 199, daysAgo: 12, ideaId: 'i11' },
  { id: 'f14', text: 'Slack alerts when an idea ships would let us tell customers the same day.', source: 'chat', customer: 'Ben Carter', company: 'Yardline Sports', mrr: 299, daysAgo: 11, ideaId: 'i1' },
  { id: 'f15', text: 'Please add a CSV export of ideas with vote counts.', source: 'widget', customer: 'Nora Svensson', company: 'Tidewater', mrr: 99, daysAgo: 10, ideaId: 'i3' },

  // Unsorted: AI should match these to ideas
  { id: 'f16', text: 'Any plans for dark mode? My eyes hurt after a long day in the dashboard.', source: 'chat', customer: 'Kai Müller', company: 'Harbor & Co', mrr: 199, daysAgo: 6 },
  { id: 'f17', text: 'Our IT team requires SSO through our identity provider before the renewal.', source: 'email', customer: 'Fatima Zahra', company: 'Juniper Health', mrr: 1890, daysAgo: 5 },
  { id: 'f18', text: 'Is there a way to get all our feedback out as a spreadsheet? CSV is fine.', source: 'email', customer: 'Peter Novak', company: 'Maple Row', mrr: 299, daysAgo: 5 },
  { id: 'f19', text: 'Would love a proper sync with Jira so tickets and ideas stay in step.', source: 'call', customer: 'Chloe Martin', company: 'Quill & Ink', mrr: 790, daysAgo: 4 },
  { id: 'f20', text: 'Do you have an iPhone or Android app? I want to check new feedback on my phone.', source: 'widget', customer: 'Diego Alves', company: 'Upland Bikes', mrr: 99, daysAgo: 3 },
  { id: 'f21', text: 'We need webhooks so our CRM knows when a customer request ships.', source: 'email', customer: 'Sofia Lindqvist', company: 'Nimbus Pay', mrr: 990, daysAgo: 2 },

  // Unsorted: a new theme the team has no idea for yet
  { id: 'f22', text: 'Keyboard shortcuts for triage would make me twice as fast. J and K to move, E to archive?', source: 'chat', customer: 'Arjun Mehta', company: 'Copperline', mrr: 490, daysAgo: 3 },
  { id: 'f23', text: 'Power users on our team asked for keyboard shortcuts in the inbox.', source: 'email', customer: 'Lena Fischer', company: 'Orchard Analytics', mrr: 890, daysAgo: 2 },
  { id: 'f24', text: 'Please add shortcuts. Clicking through fifty items with the mouse is slow.', source: 'widget', customer: 'Mark Evans', company: 'Lumen Studio', mrr: 99, daysAgo: 1 },

  // Unsorted: nothing to match, stays for a human
  { id: 'f25', text: 'Your support team answered in ten minutes on a Sunday. Thank you!', source: 'chat', customer: 'Julia Santos', company: 'Willow Learning', mrr: 299, daysAgo: 1 },
];
