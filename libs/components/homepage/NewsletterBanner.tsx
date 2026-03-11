import React, { useState } from 'react';
import { Box, Typography, TextField, IconButton } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';

const NewsletterBanner = () => {
	const [email, setEmail] = useState('');
	const [submitted, setSubmitted] = useState(false);

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		setEmail('');
		setSubmitted(true);
		setTimeout(() => setSubmitted(false), 3000);
	};

	return (
		<Box className="newsletter-banner" component="form" onSubmit={handleSubmit}>
			<Box className="newsletter-banner__content">
				<Typography className="newsletter-banner__title">Subscribe Our Newsletter</Typography>
				<Typography className="newsletter-banner__subtext">Get 25% Off First Purchase!</Typography>
			</Box>
			<Box className="newsletter-banner__form">
				<TextField
					type="email"
					placeholder="Enter your email address"
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					className="newsletter-banner__input"
					variant="outlined"
					size="small"
					inputProps={{ 'aria-label': 'Email address' }}
				/>
				<IconButton type="submit" className="newsletter-banner__btn" aria-label="Subscribe">
					<ArrowForwardIcon />
				</IconButton>
			</Box>
			{submitted && (
				<Typography className="newsletter-banner__success">Thanks for subscribing!</Typography>
			)}
		</Box>
	);
};

export default NewsletterBanner;
