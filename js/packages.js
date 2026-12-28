/* Rue's Digitals: package content. Edit names, contents and (later) prices here.
   Add  price: '$000'  to any package and it appears on its card. */
window.RuePackages = [
  { id: 'new', tab: 'New business', intro: 'No website yet? Start with everything people need to find you and remember you.', items: [
    { name: 'First Website', paint: 'blue', who: 'For a small business going online for the first time.', list: ['Professional website that works on phones', 'An agreed set of pages', 'Contact form', 'Basic search engine setup', 'Launch support and handover'] },
    { name: 'Brand and Website', paint: 'brick', who: 'For a new business that needs a look as well as a website.', list: ['Logo design and branding', 'Business card design', 'Multi-page business website', 'Contact and enquiry forms', 'First set of social media post designs'] },
    { name: 'Online Store', paint: 'green', who: 'For a business that wants to sell from day one.', list: ['Storefront and product catalogue', 'Shopping cart and checkout', 'Product and order management', 'Order notifications', 'Testing and launch'] }
  ] },
  { id: 'open', tab: 'Already have a website', intro: 'Your business is running. Refresh the look, fix the website or fill your feed.', items: [
    { name: 'Website Refresh', paint: 'blue', who: 'For a website that looks dated or does not work well.', list: ['Redesign of your current website', 'Fixes for errors and broken pages', 'Speed improvements', 'Better layout on phones', 'Updated content structure'] },
    { name: 'Social Media', paint: 'brick', who: 'For a feed that looks like it belongs to one brand.', list: ['Social media post design', 'Instagram Stories and Reels', 'Advertising design', 'Motion graphics'] },
    { name: 'Photo and Video', paint: 'ochre', who: 'For products and places that deserve better pictures.', list: ['Product photography', 'AI product photography', 'Photo retouching', 'Video editing and production', 'AI video creation'] },
    { name: 'Print and Packaging', paint: 'green', who: 'For everything customers hold in their hands.', list: ['Brochure and flyer design', 'Business card design', 'Menu and catalog design', 'Banner and poster design', 'Packaging design', 'Print and marketing materials'] }
  ] },
  { id: 'care', tab: 'Monthly care', intro: 'One website per plan. Pick how much help you want each month.', items: [
    { name: 'Website Care', paint: 'green', who: 'For a finished website that needs someone to look after it.', list: ['Software and plugin updates', 'Routine backups', 'Uptime and basic security monitoring', 'Monthly website health check', 'Small content edits', 'Email support'] },
    { name: 'Website Growth', paint: 'blue', who: 'For a website that should keep getting better.', list: ['Everything in Website Care', 'Monthly development hours', 'New sections and small design improvements', 'Basic integrations', 'Performance checks', 'Priority support'] },
    { name: 'Technology Partner', paint: 'slate', who: 'For a business that wants ongoing technical help.', list: ['Everything in Website Growth', 'More monthly development hours', 'Custom integrations', 'Booking and enquiry improvements', 'Basic workflow automation support', 'Monthly review and performance report'] }
  ] },
  { id: 'soft', tab: 'Software and AI', intro: 'For work a website alone cannot do.', items: [
    { name: 'Business System', paint: 'slate', who: 'For running bookings, customers, staff or stock in one place.', list: ['Custom dashboard', 'Database design', 'User accounts and access levels', 'Agreed workflows and features', 'Reports where needed'] },
    { name: 'Startup First Version', paint: 'brick', who: 'For founders who need a working product to show.', list: ['Feature planning', 'Core product features', 'Interface and backend', 'Testing and launch', 'Handover and next steps'] },
    { name: 'AI and Automation', paint: 'ochre', who: 'For repeated tasks and questions that take up your week.', list: ['A check of where AI or automation fits', 'Connection to your current tools', 'Automatic emails and reports', 'Testing', 'Documentation and handover'] }
  ] }
];
window.RueServices = [
  ['Website', ['New website', 'Online store', 'Landing page', 'Website redesign', 'Website fixes', 'Monthly website care']],
  ['Brand', ['Logo design and branding', 'Business card design', 'Packaging design']],
  ['Social', ['Social media post design', 'Instagram Stories and Reels', 'Advertising design', 'Motion graphics']],
  ['Photo and video', ['Product photography', 'AI product photography', 'Photo retouching', 'Video editing and production', 'AI video creation']],
  ['Print', ['Brochure and flyer design', 'Menu and catalog design', 'Banner and poster design', 'Print and marketing materials']],
  ['Software', ['Booking system', 'Business dashboard', 'Mobile app', 'Automation', 'AI features']]
];
