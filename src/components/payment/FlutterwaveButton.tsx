import { closePaymentModal, useFlutterwave } from 'flutterwave-react-v3';
import { Button } from '@/components/ui/button';
import { useAction } from 'convex/react';
import { api } from '../../../convex/_generated/api';
import { toast } from 'sonner';
import { Id } from '../../../convex/_generated/dataModel';

interface FlutterwaveButtonProps {
    amount: number;
    email: string;
    name: string;
    phone?: string;
    title: string;
    designId: Id<"designs">;
    onSuccess: () => void;
}

export default function FlutterwaveButton({
    amount,
    email,
    name,
    phone,
    title,
    designId,
    onSuccess
}: FlutterwaveButtonProps) {

    const verifyTransaction = useAction(api.payments.verifyTransaction);

    // Use test key if not provided (for development without setting env var yet)
    // Get this public key from https://dashboard.flutterwave.com/dashboard/settings/apis
    const publicKey = import.meta.env.VITE_FLUTTERWAVE_PUBLIC_KEY || "FLWPUBK_TEST-5f8f83141c2c3666b6c0000000000000-X";

    const config = {
        public_key: publicKey,
        tx_ref: Date.now().toString(),
        amount: amount,
        currency: 'NGN',
        payment_options: 'card,mobilemoney,ussd',
        customer: {
            email: email,
            phone_number: phone || '',
            name: name,
        },
        customizations: {
            title: 'Arch.Market Purchase',
            description: `Payment for ${title}`,
            logo: 'https://st2.depositphotos.com/4403291/7418/v/450/depositphotos_74189661-stock-illustration-online-shop-log.jpg',
        },
    };

    const handleFlutterPayment = useFlutterwave(config);

    return (
        <Button
            size="lg"
            className="w-full bg-[#F5A623] hover:bg-[#D48806] text-white font-bold text-lg" // Flutterwave-ish or Gold color
            onClick={() => {
                handleFlutterPayment({
                    callback: async (response) => {
                        closePaymentModal(); // this will close the modal programmatically

                        if (response.status === "successful") {
                            toast.loading("Verifying payment...");
                            try {
                                const result = await verifyTransaction({
                                    transactionId: response.transaction_id.toString(),
                                    designId: designId
                                });

                                if (result.success) {
                                    toast.success("Payment successful! You can now download.");
                                    onSuccess();
                                } else {
                                    toast.error("Verification failed. Please contact support.");
                                }
                            } catch (e) {
                                toast.error("Error connecting to server.");
                                console.error(e);
                            }
                        } else {
                            toast.error("Payment failed or cancelled.");
                        }
                    },
                    onClose: () => {
                        console.log("Payment closed");
                    },
                });
            }}
        >
            Buy Now (₦{amount.toLocaleString()})
        </Button>
    );
}
