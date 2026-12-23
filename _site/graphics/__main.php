<section>
	<h2>Graphic Design Galleries</h2>

	<p class="description">Examples of my graphic design for a variety of media and use cases.</p>
	<?php
		echo render_gallery($images = array(
			array(
				'title' => 'Emblematic Jewelry',
				'filename' => 'emblematic/_media/images/5326-gear-pin-v1-fancy.png',
				'description' => 'Examples of graphics for manufacture as pins, coins, etc.',
				'moretext' => 'Emblematic Jewelry',
				'morelink' => 'emblematic',
			),
			array(
				'title' => 'Infographics',
				'filename' => '../codex/_media/images/moods.png',
				'description' => 'Examples of my infographic and data visualization design.',
				'moretext' => 'Infographics',
				'morelink' => 'infographics',
			),
			array(
				'title' => 'Logo Design',
				'filename' => 'logos/_media/images/forrest-logo.jpg',
				'description' => 'Examples of my logos and branding.',
				'moretext' => 'Logo Design',
				'morelink' => 'logos',
			),
			array(
				'title' => 'Game Design',
				'filename' => '../eternal/_media/images/screenshots/00-01.jpg',
				'description' => 'Examples of my graphic design for computer games.',
				'moretext' => 'Game Design',
				'morelink' => '../eternal/#gallery',
			),
			array(
				'title' => 'Digital Arts',
				'filename' => 'digital/_media/images/earthset.jpg',
				'description' => 'Examples of my other design for screen.',
				'moretext' => 'Digital Arts',
				'morelink' => 'digital',
			),
			array(
				'title' => 'Print Design',
				'filename' => 'print/_media/images/resume.png',
				'description' => 'Examples of my design for print.',
				'moretext' => 'Print Design',
				'morelink' => 'print',
			),
			array(
				'title' => 'Traditional Arts',
				'filename' => 'traditional/_media/images/pentree_finished.jpg',
				'description' => 'Examples of more traditional art, in assorted media.',
				'moretext' => 'Traditional Arts',
				'morelink' => 'traditional',
			),
		));
	?>
</section>
