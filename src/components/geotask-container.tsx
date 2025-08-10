"use client";

import type { Task, Location } from "@/types";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { AddTaskForm } from "@/components/add-task-form";
import { TaskItem } from "@/components/task-item";
import { LocationManager } from "@/components/location-manager";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Toaster } from "@/components/ui/toaster";
import { FilePlus2, Archive, Map } from "lucide-react";
import { useMemo } from "react";

export default function GeotaskContainer() {
  const [tasks, setTasks] = useLocalStorage<Task[]>("geotask-tasks", []);
  const [locations, setLocations] = useLocalStorage<Location[]>("geotask-locations", []);

  const activeTasks = useMemo(() => tasks.filter((task) => !task.archived).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), [tasks]);
  const archivedTasks = useMemo(() => tasks.filter((task) => task.archived).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), [tasks]);

  const handleAddTask = (taskData: Omit<Task, 'id' | 'completed' | 'archived' | 'createdAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: crypto.randomUUID(),
      completed: false,
      archived: false,
      createdAt: new Date().toISOString(),
    };
    setTasks([newTask, ...tasks]);
  };

  const handleToggleComplete = (id: string) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const handleDelete = (id: string) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };
  
  const handleArchive = (id: string) => {
    setTasks(tasks.map((task) => task.id === id ? { ...task, archived: true } : task));
  };
  
  const handleUnarchive = (id: string) => {
    setTasks(tasks.map((task) => task.id === id ? { ...task, archived: false } : task));
  };
  
  const handleAddLocation = (locationData: Omit<Location, 'id' | 'createdAt'>) => {
    const newLocation: Location = {
        ...locationData,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
    };
    setLocations([newLocation, ...locations]);
  }

  return (
    <div className="w-full">
      <Tabs defaultValue="tasks" className="w-full">
        <TabsList className="grid w-full grid-cols-3 md:w-[400px] mb-6">
          <TabsTrigger value="tasks">
            <FilePlus2 className="mr-2 h-4 w-4" />
            Tasks
          </TabsTrigger>
          <TabsTrigger value="archived">
            <Archive className="mr-2 h-4 w-4" />
            Archived
          </TabsTrigger>
          <TabsTrigger value="locations">
            <Map className="mr-2 h-4 w-4" />
            Locations
          </TabsTrigger>
        </TabsList>
        <TabsContent value="tasks">
          <AddTaskForm onAddTask={handleAddTask} locations={locations} />
          <h2 className="text-2xl font-bold mt-8 mb-4 font-headline">My Tasks</h2>
          <div className="space-y-4">
            {activeTasks.length > 0 ? (
              activeTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggleComplete={handleToggleComplete}
                  onDelete={handleDelete}
                  onArchive={handleArchive}
                  onUnarchive={handleUnarchive}
                />
              ))
            ) : (
              <div className="text-center py-16 px-4 rounded-lg bg-card border-2 border-dashed">
                <h3 className="text-xl font-medium text-card-foreground">No active tasks</h3>
                <p className="text-muted-foreground mt-2">Add a new task above to get started!</p>
              </div>
            )}
          </div>
        </TabsContent>
        <TabsContent value="archived">
            <h2 className="text-2xl font-bold mb-4 font-headline">Archived Tasks</h2>
             <div className="space-y-4">
                {archivedTasks.length > 0 ? (
                  archivedTasks.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      onToggleComplete={handleToggleComplete}
                      onDelete={handleDelete}
                      onArchive={handleArchive}
                      onUnarchive={handleUnarchive}
                    />
                  ))
                ) : (
                  <div className="text-center py-16 px-4 rounded-lg bg-card border-2 border-dashed">
                    <h3 className="text-xl font-medium text-card-foreground">No archived tasks</h3>
                    <p className="text-muted-foreground mt-2">Your archived tasks will appear here.</p>
                  </div>
                )}
            </div>
        </TabsContent>
        <TabsContent value="locations">
            <LocationManager locations={locations} onAddLocation={handleAddLocation} />
        </TabsContent>
      </Tabs>
      <Toaster />
    </div>
  );
}
