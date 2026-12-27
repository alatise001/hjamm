"use client";

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import * as z from 'zod';
import { ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { submitVolunteerApplication } from '@/lib/publicMinistryActions';

const formSchema = z.object({
  name: z.string().min(1, 'Name is required.').max(120),
  email: z.string().email('Please enter a valid email address.'),
  phone: z
    .string()
    .min(7, 'Phone number must be at least 7 characters.')
    .max(40, 'Phone number must be at most 40 characters.'),
  ministryId: z.string().optional(),
  website: z.string().optional(),
});

export default function MissionForm({ ministries = [] }) {
  const [pending, setPending] = useState(false);
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      ministryId: '',
      website: '',
    },
  });

  async function onSubmit(values) {
    setPending(true);
    const formData = new FormData();
    for (const [key, value] of Object.entries(values)) {
      if (value !== undefined) formData.set(key, value);
    }

    const result = await submitVolunteerApplication(null, formData);
    setPending(false);

    if (!result.ok) {
      for (const [field, message] of Object.entries(
        result.fieldErrors || {},
      )) {
        form.setError(field, { message });
      }
      toast.error(result.message || 'Application failed. Try again.');
      return;
    }

    form.reset();
    toast.success(result.message);
  }

  return (
    <div className="flex flex-col gap-8">
      <form id="mission-form" onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup>
          <Controller
            name="name"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="mission-form-name">Your Name</FieldLabel>
                <Input
                  {...field}
                  id="mission-form-name"
                  autoComplete="name"
                  maxLength={120}
                  aria-invalid={fieldState.invalid}
                  placeholder="John Doe"
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="mission-form-email">
                  Email Address
                </FieldLabel>
                <Input
                  {...field}
                  id="mission-form-email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  aria-invalid={fieldState.invalid}
                  placeholder="john@example.com"
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            name="phone"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="mission-form-phone">
                  Phone Number
                </FieldLabel>
                <Input
                  {...field}
                  id="mission-form-phone"
                  type="tel"
                  autoComplete="tel"
                  maxLength={40}
                  aria-invalid={fieldState.invalid}
                  placeholder="+234 800 000 0000"
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            name="ministryId"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="mission-form-ministry">
                  Ministry
                </FieldLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger
                    id="mission-form-ministry"
                    aria-invalid={fieldState.invalid}
                  >
                    <SelectValue placeholder="Select a ministry (optional)" />
                  </SelectTrigger>
                  <SelectContent position="item-aligned">
                    {ministries.map((ministry) => (
                      <SelectItem key={ministry.id} value={ministry.id}>
                        {ministry.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            name="website"
            control={form.control}
            render={({ field }) => (
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="mission-form-website">Website</label>
                <Input
                  {...field}
                  id="mission-form-website"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>
            )}
          />
        </FieldGroup>
      </form>

      <Button
        type="submit"
        form="mission-form"
        disabled={pending}
        className="w-full rounded-[10px] tracking-[2.4px]"
      >
        {pending ? 'SENDING...' : 'SEND APPLICATION'}
        <ArrowRight className="ml-2.5 h-4 w-4" />
      </Button>
    </div>
  );
}
