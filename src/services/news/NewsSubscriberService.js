import axios from 'axios';
import { MVP_API_URL } from '../../config/api';

const NEWS_SUBSCRIBER_LINK = `${MVP_API_URL}/newsSubscriber`;

/**
 * Service for eco-news newsletter subscription API calls
 */
class NewsSubscriberService {
  /**
   * Subscribe an email to the eco-news newsletter
   *
   * @param {string} email - Subscriber's email
   * @returns {Promise<void>} Resolves when the email is saved
   */
  static async subscribe(email) {
    try {
      await axios.post(NEWS_SUBSCRIBER_LINK, { email });
    } catch (error) {
      console.error('Error subscribing to newsletter:', error);
      throw error;
    }
  }
}

export default NewsSubscriberService;
