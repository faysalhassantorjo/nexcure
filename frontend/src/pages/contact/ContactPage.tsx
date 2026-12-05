import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Mail, Building2, Globe } from 'lucide-react';
import { Breadcrumbs } from '@/src/components/common/Breadcrumbs';
import { Button } from '@/src/components/common/Button';
import { useToast } from '@/src/components/common/Toast';

const contactSchema = z.object({
  fullName: z.string().min(2, 'Please enter your full name.'),
  email: z.string().email('Please enter a valid institutional or personal email address.'),
  category: z.enum([
    'Collaboration Inquiry',
    'Research Partnership',
    'Academic Collaboration',
    'General Inquiry',
  ]),
  subject: z.string().min(4, 'Please provide a concise subject line.'),
  message: z.string().min(15, 'Please include at least 15 characters describing your inquiry.'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactPage() {
  const { showToast } = useToast();
  const [submittedData, setSubmittedData] = useState<ContactFormValues | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      category: 'Collaboration Inquiry',
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    await new Promise((r) => setTimeout(r, 250));
    setSubmittedData(values);
    showToast({
      variant: 'success',
      title: 'Demo inquiry recorded',
      description: 'This is a frontend prototype submission; no external email was dispatched.',
    });
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Contact' }]} />

      <header className="mt-6 pb-10 border-b border-[#E3E7E3]">
        <h1 className="text-[36px] md:text-[44px] font-medium tracking-[-0.025em] leading-[1.12] text-[#28312D]">
          Contact &amp; Collaboration
        </h1>
        <p className="mt-3 text-base text-[#69736D] max-w-2xl leading-relaxed">
          Connect with NexCure Research Lab regarding joint scientific grants, clinical benchmark
          evaluations, academic fellowships, or institutional inquiries.
        </p>
      </header>

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Direct Contact Channels */}
        <aside className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-6 space-y-6">
            <div className="flex items-start gap-3.5">
              <Mail className="w-4 h-4 text-[#24352F] mt-1 shrink-0" />
              <div>
                <h2 className="text-sm font-medium text-[#28312D]">General &amp; Scientific Desk</h2>
                <p className="text-sm text-[#69736D] mt-1">research@nexcure-lab.org</p>
                <p className="text-xs text-[#8A928D] mt-0.5">
                  Academic inquiries, datasets, and visiting researcher applications
                </p>
              </div>
            </div>

            <div className="pt-5 border-t border-[#E3E7E3] flex items-start gap-3.5">
              <Building2 className="w-4 h-4 text-[#24352F] mt-1 shrink-0" />
              <div>
                <h2 className="text-sm font-medium text-[#28312D]">
                  Clinical &amp; Institutional Partnerships
                </h2>
                <p className="text-sm text-[#69736D] mt-1">partnerships@nexcure-lab.org</p>
                <p className="text-xs text-[#8A928D] mt-0.5">
                  Hospital consortia, agricultural field trials, and joint research proposals
                </p>
              </div>
            </div>

            <div className="pt-5 border-t border-[#E3E7E3] flex items-start gap-3.5">
              <Globe className="w-4 h-4 text-[#24352F] mt-1 shrink-0" />
              <div>
                <h2 className="text-sm font-medium text-[#28312D]">Institute Location</h2>
                <p className="text-sm text-[#69736D] mt-1">
                  Building 4, Biomedical Science Campus
                </p>
                <p className="text-xs text-[#8A928D] mt-0.5">
                  Interdisciplinary Computational &amp; Experimental Wing
                </p>
              </div>
            </div>
          </div>

          <div className="bg-[#E9EEEA] border border-[#D4DDD6] rounded-[12px] p-5 text-xs text-[#28312D] leading-relaxed">
            <strong>Prototype Notice:</strong> This contact form validates inputs client-side and
            simulates submission locally without a backend server.
          </div>
        </aside>

        {/* Inquiry Form */}
        <div className="lg:col-span-7">
          {submittedData ? (
            <div className="bg-white border border-[#E3E7E3] rounded-[12px] p-8 space-y-4">
              <div className="flex items-center gap-2.5 text-[#2F5E46]">
                <CheckCircle2 className="w-5 h-5" />
                <h2 className="text-lg font-medium text-[#28312D]">
                  Demo Inquiry Submitted Successfully
                </h2>
              </div>
              <p className="text-sm text-[#69736D] leading-relaxed">
                Thank you, <span className="text-[#28312D] font-medium">{submittedData.fullName}</span>.
                Your <span className="text-[#28312D] font-medium">{submittedData.category}</span>{' '}
                regarding &ldquo;{submittedData.subject}&rdquo; was validated in demo mode. Because
                no backend mail relay is connected, no external transmission occurred.
              </p>
              <div className="pt-2">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setSubmittedData(null);
                    reset();
                  }}
                >
                  Send another demo inquiry
                </Button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="bg-white border border-[#E3E7E3] rounded-[12px] p-6 sm:p-8 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-xs font-medium text-[#28312D] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    {...register('fullName')}
                    placeholder="Dr. Maria Lindholm"
                    className="w-full h-10 px-3.5 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-[#8C3B3B]">{errors.fullName.message}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="block text-xs font-medium text-[#28312D] mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    {...register('email')}
                    placeholder="m.lindholm@university.edu"
                    className="w-full h-10 px-3.5 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-[#8C3B3B]">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="category"
                    className="block text-xs font-medium text-[#28312D] mb-1.5"
                  >
                    Inquiry Category
                  </label>
                  <select
                    id="category"
                    {...register('category')}
                    className="w-full h-10 px-3 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
                  >
                    <option value="Collaboration Inquiry">Collaboration Inquiry</option>
                    <option value="Research Partnership">Research Partnership</option>
                    <option value="Academic Collaboration">Academic Collaboration</option>
                    <option value="General Inquiry">General Inquiry</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="subject"
                    className="block text-xs font-medium text-[#28312D] mb-1.5"
                  >
                    Subject
                  </label>
                  <input
                    id="subject"
                    type="text"
                    {...register('subject')}
                    placeholder="Joint benchmark evaluation proposal"
                    className="w-full h-10 px-3.5 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none"
                  />
                  {errors.subject && (
                    <p className="mt-1 text-xs text-[#8C3B3B]">{errors.subject.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="block text-xs font-medium text-[#28312D] mb-1.5"
                >
                  Message
                </label>
                <textarea
                  id="message"
                  rows={5}
                  {...register('message')}
                  placeholder="Describe your research group, proposed scope, or inquiry..."
                  className="w-full p-3.5 bg-[#F6F7F5] border border-[#E3E7E3] rounded-[8px] text-sm text-[#28312D] focus:bg-white focus:border-[#24352F] focus:outline-none resize-y"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-[#8C3B3B]">{errors.message.message}</p>
                )}
              </div>

              <div className="pt-2 flex items-center justify-between gap-4">
                <span className="text-xs text-[#8A928D]">Demo submission only</span>
                <Button type="submit" variant="primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting...' : 'Submit Inquiry'}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
