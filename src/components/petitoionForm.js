"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import * as z from "zod"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

import {
    Field,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldSet,
    FieldLegend
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
    InputGroup,
    InputGroupAddon,
    InputGroupText,
    InputGroupTextarea,
} from "@/components/ui/input-group"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner"
import { submitPrayerRequest } from "@/lib/publicSubmissionActions"

const formSchema = z.object({
    name: z
        .string()
        .max(32, "Name must be at most 32 characters.")
        .optional(),
    email: z
        .string()
        // .email({ message: "Invalid email address format." })
        .optional(),
    message: z
        .string()
        .min(20, "Prayer Request must be at least 20 characters.")
        .nonoptional(),

    urgent: z.boolean()
    .optional(),
    website: z.string().optional()
    ,

})

const REQUEST_STATUS = {
    IDEAL: "ideal",
    PENDING: "pending",
    SUCCESS: "success",
    ERROR: "error",
};


export default function PetitionForm() {
    const [requestStatus, setRequestStatus] = React.useState(
        REQUEST_STATUS.IDEAL
    );

    const form = useForm({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: "",
            email: "",
            message: "",
            urgent: false,
            website: ""
        },
    })

    async function onSubmit(data) {
        setRequestStatus(REQUEST_STATUS.PENDING);
        const formData = new FormData();
        for (const [key, value] of Object.entries(data)) {
            formData.set(key, typeof value === "boolean" ? String(value) : value ?? "");
        }
        const result = await submitPrayerRequest(null, formData);
        if (!result.ok) {
            for (const [field, message] of Object.entries(result.fieldErrors || {})) {
                form.setError(field, { message });
            }
            toast.error(result.message || "Prayer request submission failed, try again later.");
            setRequestStatus(REQUEST_STATUS.ERROR);
            return;
        }
        form.reset();
        toast.success(result.message);
        setRequestStatus(REQUEST_STATUS.SUCCESS);
    }

    return (
        <div className="flex flex-col gap-8">


            <form id="prayer-request" onSubmit={form.handleSubmit(onSubmit)}>
                <FieldGroup className="grid gap-8 md:grid-cols-2">
                    <Controller
                        name="name"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="prayer-request-name">
                                    Your Name
                                </FieldLabel>
                                <Input
                                    {...field}
                                    id="prayer-request-name"
                                    aria-invalid={fieldState.invalid}
                                    placeholder="Full Name (or Anonymous)"
                                    autoComplete="off"
                                />
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />

                    <Controller
                        name="email"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="prayer-request-email">
                                    Email Address
                                </FieldLabel>
                                <Input
                                    {...field}
                                    id="prayer-request-email"
                                    aria-invalid={fieldState.invalid}
                                    placeholder="For spiritual encouragement (Optional)"
                                    autoComplete="off"
                                />
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />

                    <Controller
                        name="message"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid} className="md:col-span-2">
                                <FieldLabel htmlFor="prayer-request-message">
                                    Your Message
                                </FieldLabel>
                                <Textarea
                                    {...field}
                                    id="prayer-request-message"
                                    aria-invalid={fieldState.invalid}
                                    placeholder="Share your prayer request with us..."
                                    className="min-h-39"
                                />
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />


                    <Controller
                        name="urgent"
                        control={form.control}
                        render={({ field, fieldState }) => (

                            <Field
                                className="md:col-span-2"
                                orientation="horizontal"
                                data-invalid={fieldState.invalid}
                            >
                                <Checkbox
                                    id={`prayer-request-urgent`}
                                    name={field.name}
                                    aria-invalid={fieldState.invalid}
                                    checked={field.value}
                                    onCheckedChange={field.onChange}


                                />
                                <FieldLabel
                                    htmlFor={`prayer-request-urgent`}
                                    className="font-normal"
                                >
                                    This is an urgent request for the Intercessory Ministry
                                </FieldLabel>
                            </Field>
                        )}
                    />

                    <Controller
                        name="website"
                        control={form.control}
                        render={({ field }) => (
                            <div className="sr-only" aria-hidden="true">
                                <label htmlFor="prayer-request-website">Website</label>
                                <Input {...field} id="prayer-request-website" tabIndex={-1} autoComplete="off" />
                            </div>
                        )}
                    />

                </FieldGroup>
            </form>



            <Button type="submit" form="prayer-request" className="w-full rounded-[10px] tracking-[2.4px]">
                {requestStatus === REQUEST_STATUS.PENDING ? "SENDING..." : "SEND TO THE ALTAR"}
            </Button>


        </div>


    )
}
