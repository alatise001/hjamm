'use client';

import { useRouter } from 'next/navigation';
import { useState, useCallback, useRef, useEffect } from 'react';

import Link from 'next/link';
import Image from 'next/image';
import { routes } from '@/routes';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { MoveLeft } from 'lucide-react';

export default function BulkUploadGalleryPage() {
  const router = useRouter();
  const [collections, setCollections] = useState([]);
  const [selectedCollection, setSelectedCollection] = useState('');
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef(null);

  useEffect(() => {
    async function fetchCollections() {
      try {
        const response = await fetch(
          '/api/admin/gallery/collections?simple=true'
        );
        if (response.ok) {
          const data = await response.json();
          setCollections(data);
          if (data.length > 0) {
            setSelectedCollection(data[0].id);
          }
        }
      } catch (error) {
        console.error('Failed to fetch collections:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchCollections();
  }, []);

  function handleDrag(event) {
    event.preventDefault();
    event.stopPropagation();
    if (event.type === 'dragenter' || event.type === 'dragover') {
      setDragActive(true);
    } else if (event.type === 'dragleave') {
      setDragActive(false);
    }
  }

  function handleDrop(event) {
    event.preventDefault();
    event.stopPropagation();
    setDragActive(false);

    const droppedFiles = Array.from(event.dataTransfer.files).filter((file) =>
      ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
    );

    addFiles(droppedFiles);
  }

  function handleFileSelect(event) {
    const selectedFiles = Array.from(event.target.files).filter((file) =>
      ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
    );
    addFiles(selectedFiles);
  }

  function addFiles(newFiles) {
    const filesWithPreviews = newFiles.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      caption: '',
    }));
    setFiles((prev) => [...prev, ...filesWithPreviews]);
  }

  function removeFile(index) {
    setFiles((prev) => {
      const removed = prev[index];
      if (removed?.preview) {
        URL.revokeObjectURL(removed.preview);
      }
      return prev.filter((_, i) => i !== index);
    });
  }

  function handleCaptionChange(index, caption) {
    setFiles((prev) =>
      prev.map((file, i) => (i === index ? { ...file, caption } : file))
    );
  }

  async function handleUpload() {
    if (files.length === 0 || !selectedCollection) {
      alert('Please select files and a collection.');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('collectionId', selectedCollection);

      files.forEach((file, index) => {
        formData.append('files', file.file);
        formData.append(`captions[${index}]`, file.caption || '');
      });

      const response = await fetch('/api/admin/gallery/photos/bulk', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      router.push(routes.adminGallery);
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed. Please try again.');
    }
  }

  return (
    <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
      <div className="mx-auto max-w-[1020px]">
        <Link
          href={routes.adminGallery}
          className="inline-flex items-center justify-center gap-2 font-switzer text-[12px] font-semibold leading-[17px] text-admin-red"
        >
          <MoveLeft className="text-[13px]  w-[15px] h-[15px]" />
          Gallery
        </Link>

        <section className="mt-4 flex items-center justify-between gap-3">
          <div className="flex flex-col gap-3 flex-1">
            <h1 className="font-gambetta text-[36px] font-medium leading-[49px] text-admin-ink">
              Bulk upload photos
            </h1>
            <p className="font-switzer text-[14px] leading-[19px] text-admin-muted">
              Add several photos at once and write captions before saving.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              className="h-[38px] md:h-[38px] rounded-[7px] capitalize border border-admin-border bg-white px-[13px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleUpload}
              disabled={files.length === 0 || !selectedCollection || loading}
              className="h-[38px] md:h-[38px] w-fit rounded-[7px] bg-admin-red px-[13px] capitalize font-switzer text-[13px] font-semibold leading-[18px] text-white disabled:opacity-50"
            >
              {loading ? 'Loading…' : 'Upload photos'}
            </Button>
          </div>
        </section>

        <section className="mt-4 flex gap-15">
          <div className="min-w-0 flex-1 flex-col gap-13">
            <section className="rounded-[9px] border border-admin-border bg-white p-[15px_17px] gap-12">
              <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                Files
              </h2>
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`relative flex flex-col items-center gap-8 rounded-[7px] border border-admin-border p-[22px_15px] transition-colors ${
                  dragActive
                    ? 'bg-admin-panel border-admin-red'
                    : 'bg-[#F5F1ED]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleFileSelect}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <p className="font-switzer text-[14px] font-semibold leading-[19px] text-admin-ink">
                  Drag and drop photos here
                </p>
                <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                  JPG, PNG, or WebP · Images are resized automatically
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-[38px] md:h-[38px] rounded-[7px] border capitalize border-admin-border bg-white px-[13px] py-[10px] font-switzer text-[13px] font-semibold leading-[18px] text-admin-red"
                >
                  Choose files
                </Button>
              </div>
            </section>

            {files.length > 0 && (
              <section className="rounded-[9px] border border-admin-border bg-white p-[15px_17px] gap-12">
                <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                  Ready to upload
                </h2>
                <div className="flex flex-col gap-5">
                  {files.map((file, index) => (
                    <div key={index} className="flex items-center gap-12">
                      <div className="relative h-[68px] w-[83px] flex-shrink-0 overflow-hidden rounded-[6px]">
                        <Image
                          src={file.preview}
                          alt=""
                          fill
                          className="object-cover"
                          sizes="83px"
                        />
                      </div>
                      <div className="min-w-0 flex-1 flex-col gap-6">
                        <p className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-ink truncate">
                          {file.file.name}
                        </p>
                        <div className="flex flex-col gap-2">
                          <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink">
                            Caption
                          </p>
                          <input
                            type="text"
                            value={file.caption || ''}
                            onChange={(e) =>
                              handleCaptionChange(index, e.target.value)
                            }
                            placeholder="Caption"
                            className="h-[38px] bg-white border border-admin-border rounded-[6px] font-switzer text-[13px] text-admin-ink placeholder:text-admin-muted px-[10px]"
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="font-switzer text-[13px] font-semibold leading-[18px] text-admin-red hover:underline"
                      >
                        Remove file
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="shrink-0 w-[292px]">
            <section className="rounded-[9px] border border-admin-border bg-white p-[15px_17px] gap-12">
              <h2 className="font-gambetta text-[20px] font-medium leading-[27px] text-admin-ink">
                Destination
              </h2>
              <div className="flex flex-col gap-5">
                <div>
                  <p className="font-switzer text-[12px] font-semibold leading-[17px] text-admin-ink mb-2">
                    Collection *
                  </p>
                  {loading ? (
                    <Select
                      value={selectedCollection}
                      onValueChange={setSelectedCollection}
                      disabled
                    >
                      <SelectTrigger className="h-[38px] bg-white border border-admin-border rounded-[6px] font-switzer text-[13px] text-admin-muted">
                        <SelectValue placeholder="Loading collections…" />
                      </SelectTrigger>
                      <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]" />
                    </Select>
                  ) : (
                    <Select
                      value={selectedCollection}
                      onValueChange={setSelectedCollection}
                    >
                      <SelectTrigger className="h-[38px] bg-white border border-admin-border rounded-[6px] font-switzer text-[13px] text-admin-muted">
                        <SelectValue placeholder="Select collection" />
                      </SelectTrigger>
                      <SelectContent className="bg-white border border-admin-border font-switzer text-[13px]">
                        {collections.map((collection) => (
                          <SelectItem
                            key={collection.id}
                            value={collection.id}
                            className="text-admin-ink"
                          >
                            {collection.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>
                <p className="font-switzer text-[12px] leading-[17px] text-admin-muted">
                  Photos follow the collection&apos;s visibility after
                  uploading.
                </p>
              </div>
            </section>
          </aside>
        </section>
      </div>
    </main>
  );
}
