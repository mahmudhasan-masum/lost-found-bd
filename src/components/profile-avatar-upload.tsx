"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import {
    Camera,
    ImagePlus,
    Loader2,
    UserRound,
    Trash2,
} from "lucide-react";

type Props = {
    initialImage: string | null;
    bn: boolean;
};

export default function ProfileAvatarUpload({
    initialImage,
    bn,
}: Props) {
    const router = useRouter();
    const inputRef = useRef<HTMLInputElement>(null);

    const [preview, setPreview] = useState(initialImage);
    const [uploading, setUploading] = useState(false);
    const [removing, setRemoving] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState(false);

    async function handleImageChange(
        event: React.ChangeEvent<HTMLInputElement>
    ) {
        const file = event.target.files?.[0];

        if (!file) return;

        setMessage("");
        setError(false);

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            setError(true);
            setMessage(
                bn
                    ? "শুধু JPG, PNG অথবা WebP ছবি নির্বাচন করুন।"
                    : "Only JPG, PNG or WebP images are allowed."
            );
            event.target.value = "";
            return;
        }

        if (file.size === 0 || file.size > 5 * 1024 * 1024) {
            setError(true);
            setMessage(
                bn
                    ? "ছবির সাইজ সর্বোচ্চ ৫ MB হতে পারবে।"
                    : "Image size must not exceed 5 MB."
            );
            event.target.value = "";
            return;
        }

        const localPreview = URL.createObjectURL(file);

        setPreview(localPreview);
        setUploading(true);

        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await fetch("/api/profile/avatar", {
                method: "POST",
                body: formData,
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Upload failed");
            }

            setPreview(result.imageUrl);

            setMessage(
                bn
                    ? "প্রোফাইল ছবি সফলভাবে আপলোড হয়েছে।"
                    : "Profile picture uploaded successfully."
            );

            router.refresh();
        } catch (err) {
            setError(true);

            setMessage(
                err instanceof Error
                    ? err.message
                    : bn
                        ? "ছবি আপলোড করা যায়নি। আবার চেষ্টা করুন।"
                        : "Image upload failed. Please try again."
            );

            setPreview(initialImage);
        } finally {
            setUploading(false);
            URL.revokeObjectURL(localPreview);

            if (inputRef.current) {
                inputRef.current.value = "";
            }
        }
    }

    async function handleRemoveImage() {
        const confirmed = window.confirm(
            bn
                ? "আপনি কি নিশ্চিত যে প্রোফাইল ছবি সরাতে চান?"
                : "Are you sure you want to remove your profile picture?"
        );

        if (!confirmed) return;

        setMessage("");
        setError(false);
        setRemoving(true);

        try {
            const response = await fetch("/api/profile/avatar", {
                method: "DELETE",
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || "Remove failed");
            }

            setPreview(null);

            setMessage(
                bn
                    ? "প্রোফাইল ছবি সফলভাবে সরানো হয়েছে।"
                    : "Profile picture removed successfully."
            );

            router.refresh();
        } catch (err) {
            setError(true);

            setMessage(
                err instanceof Error
                    ? err.message
                    : bn
                        ? "ছবি সরানো যায়নি। আবার চেষ্টা করুন।"
                        : "Could not remove the picture. Please try again."
            );
        } finally {
            setRemoving(false);
        }
    }

    const busy = uploading || removing;

    return (
        <div className="flex flex-col items-center gap-4">

            {/* Profile Image */}
            <div className="relative">
                <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-card bg-emerald-100 text-emerald-700 shadow-md dark:bg-emerald-950 dark:text-emerald-300">

                    {preview ? (
                        <img
                            src={preview}
                            alt="Profile"
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <UserRound size={55} />
                    )}

                </div>

                <button
                    type="button"
                    disabled={busy}
                    onClick={() => inputRef.current?.click()}
                    aria-label={
                        bn
                            ? "ছবি পরিবর্তন করুন"
                            : "Change profile picture"
                    }
                    className="absolute bottom-1 right-1 flex h-10 w-10 items-center justify-center rounded-full border-4 border-card bg-primary text-white shadow-md transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {uploading ? (
                        <Loader2 size={18} className="animate-spin" />
                    ) : (
                        <Camera size={18} />
                    )}
                </button>
            </div>

            {/* Hidden File Input */}
            <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="hidden"
            />

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3">

                <button
                    type="button"
                    disabled={busy}
                    onClick={() => inputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-5 py-2.5 text-sm font-bold transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {uploading ? (
                        <Loader2
                            size={17}
                            className="animate-spin"
                        />
                    ) : (
                        <ImagePlus size={17} />
                    )}

                    {uploading
                        ? bn ? "আপলোড হচ্ছে..." : "Uploading..."
                        : bn ? "ছবি পরিবর্তন করুন" : "Change Picture"}
                </button>

                {preview && (
                    <button
                        type="button"
                        disabled={busy}
                        onClick={handleRemoveImage}
                        className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-950"
                    >
                        {removing ? (
                            <Loader2
                                size={17}
                                className="animate-spin"
                            />
                        ) : (
                            <Trash2 size={17} />
                        )}

                        {removing
                            ? bn ? "সরানো হচ্ছে..." : "Removing..."
                            : bn ? "ছবি সরান" : "Remove Picture"}
                    </button>
                )}

            </div>

            <p className="text-xs text-muted-foreground">
                {bn
                    ? "JPG, PNG অথবা WebP · সর্বোচ্চ ৫ MB"
                    : "JPG, PNG or WebP · Maximum 5 MB"}
            </p>

            {message && (
                <p
                    role="status"
                    className={`text-center text-xs font-semibold ${error
                            ? "text-red-500"
                            : "text-emerald-600"
                        }`}
                >
                    {message}
                </p>
            )}

        </div>
    );
}