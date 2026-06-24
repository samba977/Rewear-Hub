// controllers/reviewController.js

import Review from '../models/Review.js';

export const createReviewController = async (req, res) => {
  try {
    const { seller, rating, comment } = req.body;

    const existingReview = await Review.findOne({
      reviewer: req.user._id,
      seller,
    });

    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this seller' });
    }

    const review = await Review.create({
      reviewer: req.user._id,
      seller,
      rating,
      comment,
    });

    res.status(201).json({ message: 'Review submitted', review });
  } catch (err) {
    res.status(500).json({ message: 'Error submitting review' });
  }
};

export const getReviewsForSellerController = async (req, res) => {
  try {
    const { sellerId } = req.params;
    const reviews = await Review.find({ seller: sellerId })
      .populate('reviewer', 'fullName avatar')
      .sort({ createdAt: -1 });

    res.status(200).json(reviews);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching reviews' });
  }
};
