"use client";

import type { Task } from "@/types";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Archive, Trash2, MapPin, Undo } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type TaskItemProps = {
  task: Task;
  onToggleComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onArchive: (id: string) => void;
  onUnarchive: (id: string) => void;
};

export function TaskItem({ task, onToggleComplete, onDelete, onArchive, onUnarchive }: TaskItemProps) {
  const formattedDate = new Date(task.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <TooltipProvider delayDuration={100}>
      <Card
        className={cn(
          "w-full transition-all duration-300 transform hover:shadow-lg",
          task.completed ? "bg-card/50" : "bg-card",
          "animate-in fade-in-0 slide-in-from-bottom-5 duration-500"
        )}
      >
        <CardContent className="p-4 flex items-start gap-4">
          <div className="flex items-center h-full pt-1">
            <Checkbox
              id={`task-${task.id}`}
              checked={task.completed}
              onCheckedChange={() => onToggleComplete(task.id)}
              aria-label={`Mark task as ${task.completed ? 'incomplete' : 'complete'}`}
              className="transition-transform hover:scale-110"
            />
          </div>
          <div className="flex-grow">
            <label
              htmlFor={`task-${task.id}`}
              className={cn(
                "font-medium transition-colors cursor-pointer",
                task.completed ? "line-through text-muted-foreground" : "text-card-foreground"
              )}
            >
              {task.text}
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="text-xs">{formattedDate}</span>
              {task.category && (
                <>
                  <span className="text-xs">&bull;</span>
                  <Badge variant="secondary">{task.category}</Badge>
                </>
              )}
              {task.tags?.map((tag) => (
                <Badge key={tag} variant="outline" className="py-0.5">{tag}</Badge>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-1">
            {task.locationLink && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    asChild
                    className="text-primary hover:bg-primary/10"
                  >
                    <a href={task.locationLink} target="_blank" rel="noopener noreferrer">
                      <MapPin className="h-5 w-5" />
                      <span className="sr-only">Open location in Google Maps</span>
                    </a>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Open in Google Maps</p>
                </TooltipContent>
              </Tooltip>
            )}
            {task.archived ? (
                 <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" onClick={() => onUnarchive(task.id)} className="text-blue-500 hover:bg-blue-500/10">
                        <Undo className="h-5 w-5" />
                        <span className="sr-only">Unarchive Task</span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Unarchive Task</p>
                    </TooltipContent>
                </Tooltip>
            ) : (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => onArchive(task.id)} className="text-amber-500 hover:bg-amber-500/10">
                            <Archive className="h-5 w-5" />
                            <span className="sr-only">Archive Task</span>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Archive Task</p>
                    </TooltipContent>
                </Tooltip>
            )}

            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onDelete(task.id)}
                  className="text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-5 w-5" />
                  <span className="sr-only">Delete Task</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Delete Task</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}
