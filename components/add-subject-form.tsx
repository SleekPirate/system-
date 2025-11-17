"use client";

import { useState } from "react";
import { useRouter } from 'next/navigation';
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft } from 'lucide-react';
import Link from "next/link";

interface AddSubjectFormProps {
  userId: string;
}

export function AddSubjectForm({ userId }: AddSubjectFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const supabase = createClient();

    try {
      const { error: insertError } = await supabase.from("subjects").insert({
        code: formData.get("code") as string,
        name: formData.get("name") as string,
        description: formData.get("description") as string || null,
        credits: parseInt(formData.get("credits") as string),
        created_by: userId,
      });

      if (insertError) throw insertError;

      router.push("/subjects");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="code">Subject Code *</Label>
              <Input
                id="code"
                name="code"
                placeholder="MATH101"
                required
              />
              <p className="text-xs text-gray-500">Unique identifier for the subject</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Subject Name *</Label>
              <Input
                id="name"
                name="name"
                placeholder="Mathematics"
                required
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="credits">Credits *</Label>
              <Input
                id="credits"
                name="credits"
                type="number"
                min="1"
                max="10"
                defaultValue="3"
                required
              />
              <p className="text-xs text-gray-500">Number of credit hours (1-10)</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Brief description of the subject"
              rows={4}
            />
          </div>

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="flex gap-4 pt-4">
            <Link href="/subjects" className="flex-1">
              <Button type="button" variant="outline" className="w-full gap-2">
                <ArrowLeft className="h-4 w-4" />
                Cancel
              </Button>
            </Link>
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? "Adding..." : "Add Subject"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
