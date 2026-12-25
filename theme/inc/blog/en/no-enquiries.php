<?php
/** Article: visitors but no enquiries. Blocks and tokens: see inc/blog.php. */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

return array(
	'title'  => 'Website Visitors but No Enquiries? 7 Checks | Zenterra IT',
	'desc'   => 'People visit your website but nobody writes? Seven things you can check yourself in half an hour, what usually fixes each one, and when you need a developer.',
	'h1'     => 'Visitors but no enquiries: 7 things to check on your website',
	'teaser' => 'Half an hour, a phone and no technical knowledge. Start with the form: sometimes the enquiries are there, but nobody receives them.',
	'lead'   => 'Before you pay for a new website or for ads, spend half an hour on this list. You need a phone, a friend and no technical knowledge. Several of these problems cost nothing to fix.',
	'body'   => <<<'HTML'
<h2>First: do people come at all?</h2>
<p>Open your visitor statistics or <a href="https://search.google.com/search-console/about" target="_blank" rel="noopener">Google Search Console</a>, which is free. Say two visitors in a hundred write to you. Then fifty visitors a month means one enquiry, and the site may be fine: it just needs more people.</p>
<p>If several hundred come and nobody writes, go through the list.</p>

<h2>1. Send yourself an enquiry</h2>
<p>Fill in your own form as a customer would, from a phone. Then see where the message lands, and when. It may be in spam, in the inbox of someone who left a year ago, or nowhere.</p>
<p>A form can say “Thank you” and deliver nothing. Repeat this test every month, because a hosting or password change can break it without a sign.</p>

<h2>2. Open the site on a phone without Wi-Fi</h2>
<p>Count the seconds until you can read something useful. Google calls it good when the main content appears <a href="https://web.dev/articles/lcp" target="_blank" rel="noopener">within 2.5 seconds</a>. If you’re still looking at a white screen after five, many people have already gone back to the search results.</p>
<p>The usual causes are huge photos, a slider on the first screen and too many add-ons.</p>

<h2>3. Show the first screen to a friend for five seconds</h2>
<p>Take the phone back and ask: what do they sell, where, and what would you press next? If the answer is “something about quality and an individual approach”, rewrite the heading.</p>
<p>“Car repair in Leeds, diagnosis from £40, book online” is not poetry, but it works.</p>

<h2>4. Look for a price</h2>
<p>Without a price, people assume it’s expensive, or that they’ll have to talk to a salesperson. If every job is different, give a range, a “from” price, or an example: “A kitchen like this one took three weeks and cost this much.”</p>

<h2>5. Count the steps to contact you</h2>
<ul>
<li>Tap the phone number. Does it start a call?</li>
<li>Is there a messenger, for people who don’t like calling?</li>
<li>How many fields does the form have? A name, a contact and one question are enough to start.</li>
<li>Is it clear when you’ll answer?</li>
</ul>
<p>If people can choose a time themselves, even better: they can do it at eleven at night, when you’re not at the phone.</p>

<h2>6. Look for proof that you exist</h2>
<p>Real photos of your place and your work. An address. Reviews with a link to where they were left. A year in the footer that isn’t 2019. Stock photos of smiling people in headsets do the opposite.</p>

<h2>7. Check that Google can see you</h2>
<p>Type <strong>site:yourdomain.com</strong> into Google, with your own address. If nothing comes up, the site may be closed to search engines. Developers close it while they build, and sometimes forget to open it again.</p>
<p>Our free check finds this in a few seconds, along with speed, mobile and contact problems:</p>
[check]

<h2>What to fix first</h2>
<div class="post-table"><table>
<thead><tr><th>What you found</th><th>What usually helps</th><th>Who can do it</th></tr></thead>
<tbody>
<tr><td>The form doesn’t deliver</td><td>Set up proper mail sending and a second address for copies</td><td>A developer, usually within a day</td></tr>
<tr><td>Unclear first screen, no price</td><td>A new heading, a price range</td><td>You, in an evening</td></tr>
<tr><td>Heavy photos</td><td>Shrink them before uploading</td><td>You, or whoever looks after the site</td></tr>
<tr><td>Hard to use on a phone, slow everywhere</td><td>A redesign that keeps your texts and addresses</td><td>A developer, {redesign} with us</td></tr>
<tr><td>Closed to search engines</td><td>One setting</td><td>Whoever has access to the site</td></tr>
</tbody></table></div>
<p>Start from the top: there’s no point in bringing more people to a form that doesn’t work.</p>

<h2>When you don’t need a new website</h2>
<p>If the site opens fast, works on a phone and the form delivers, don’t rebuild it. Fix the heading, add prices and proof, and give it a month. If it still brings nobody, the question is where your customers look for you, not what the site looks like.</p>
HTML
);
