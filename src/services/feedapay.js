// services/feedapay.js
import axios from 'axios';

class FeedapayService {
    constructor() {
        this.publicKey = process.env.REACT_APP_FEEDAPAY_PUBLIC_KEY;
        this.apiUrl = process.env.REACT_APP_FEEDAPAY_API_URL;
    }

    async initializePayment(data) {
        try {
            const response = await axios.post(`${this.apiUrl}/payment/init`, {
                ...data,
                public_key: this.publicKey
            });
            return response.data;
        } catch (error) {
            console.error('Feedapay error:', error);
            throw error;
        }
    }

    async checkPaymentStatus(transactionId) {
        try {
            const response = await axios.get(`${this.apiUrl}/payment/status/${transactionId}`, {
                params: {
                    public_key: this.publicKey
                }
            });
            return response.data;
        } catch (error) {
            console.error('Feedapay status error:', error);
            throw error;
        }
    }
}

export default new FeedapayService();