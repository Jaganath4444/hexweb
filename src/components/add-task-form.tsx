"use client";

import type { Task, Location } from "@/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { suggestLocationLink } from "@/ai/flows/suggest-location-link";
import React, { useState, useEffect, useCallback } from "react";
import { Loader2, Sparkles, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const formSchema = z.object({
  text: z.string().min(3, "Task must be at least 3 characters long."),
  locationLink: z.string().url("Please enter a valid URL.").optional().or(z.literal("")),
  category: z.string().optional(),
  tags: z.string().optional(),
});

type AddTaskFormProps = {
  onAddTask: (task: Omit<Task, 'id' | 'completed' | 'archived' | 'createdAt'>) => void;
  locations: Location[];
};

export function AddTaskForm({ onAddTask, locations }: AddTaskFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      text: "",
      locationLink: "",
      category: "",
      tags: "",
    },
  });

  const [suggestedLink, setSuggestedLink] = useState<string | null>(null);
  const [isLoadingSuggestion, setIsLoadingSuggestion] = useState(false);
  
  const taskText = form.watch("text");

  const getSuggestion = useCallback(async (text: string) => {
    if (text.trim().length < 10) {
      setSuggestedLink(null);
      return;
    }
    setIsLoadingSuggestion(true);
    try {
      const result = await suggestLocationLink({ taskText: text });
      setSuggestedLink(result.suggestedMapLink ?? null);
    } catch (error) {
      console.error("AI suggestion failed:", error);
      setSuggestedLink(null);
    } finally {
      setIsLoadingSuggestion(false);
    }
  }, []);

  useEffect(() => {
    const debouncedGetSuggestion = setTimeout(() => {
      getSuggestion(taskText);
    }, 1000);

    return () => clearTimeout(debouncedGetSuggestion);
  }, [taskText, getSuggestion]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    const newTags = values.tags ? values.tags.split(",").map((tag) => tag.trim()).filter(Boolean) : [];
    onAddTask({ ...values, tags: newTags });
    form.reset();
    setSuggestedLink(null);
  }

  const handleUseSuggestion = () => {
    if (suggestedLink) {
      form.setValue("locationLink", suggestedLink);
      setSuggestedLink(null);
    }
  };
  
  const handleLocationSelect = (locationId: string) => {
    const selectedLocation = locations.find(loc => loc.id === locationId);
    if(selectedLocation) {
        const gmapsLink = `https://www.google.com/maps?q=${selectedLocation.latitude},${selectedLocation.longitude}`;
        form.setValue("locationLink", gmapsLink);
    }
  }

  return (
    <Card className="mb-8 shadow-lg animate-in fade-in-0 zoom-in-95 duration-500">
      <CardContent className="p-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="text"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Task</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., Pick up groceries from the store on Main St" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {isLoadingSuggestion && (
              <div className="flex items-center text-sm text-muted-foreground animate-pulse">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Checking for locations in your task...
              </div>
            )}
            {suggestedLink && (
              <div className="flex items-center justify-between p-3 rounded-md bg-accent/20 border border-accent/50 animate-in fade-in-0 duration-500">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-accent-foreground/80" />
                  <span className="text-sm font-medium text-accent-foreground">AI Suggestion: <a href={suggestedLink} target="_blank" rel="noopener noreferrer" className="underline hover:opacity-80">{suggestedLink}</a></span>
                </div>
                <Button type="button" size="sm" onClick={handleUseSuggestion} variant="outline">Use Link</Button>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6">
                 <FormField
                  control={form.control}
                  name="locationLink"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location Link (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="https://maps.app.goo.gl/..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormItem>
                   <FormLabel>Or Select Saved Location</FormLabel>
                   <Select onValueChange={handleLocationSelect} disabled={locations.length === 0}>
                        <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a saved location" />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {locations.map(loc => (
                                <SelectItem key={loc.id} value={loc.id}>
                                    <div className="flex items-center gap-2">
                                        <MapPin className="h-4 w-4 text-muted-foreground" />
                                        {loc.name}
                                    </div>
                                </SelectItem>
                            ))}
                        </SelectContent>
                   </Select>
                </FormItem>
            </div>
            <div className="grid md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Work, Personal" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="tags"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tags (Optional, comma-separated)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., urgent, important" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </div>
            <Button type="submit" className="w-full md:w-auto transition-transform hover:scale-105">Add Task</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
