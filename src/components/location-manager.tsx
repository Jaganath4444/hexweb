"use client";

import type { Location } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Loader2, MapPin, Save } from "lucide-react";
import { useState } from "react";

type LocationManagerProps = {
  locations: Location[];
  onAddLocation: (location: Omit<Location, "id" | "createdAt">) => void;
};

type Coords = {
    latitude: number;
    longitude: number;
}

export function LocationManager({ locations, onAddLocation }: LocationManagerProps) {
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [isNamelocationDialogOpen, setIsNameLocationDialogOpen] = useState(false);
  const [newLocationCoords, setNewLocationCoords] = useState<Coords | null>(null);
  const [locationName, setLocationName] = useState("");
  const { toast } = useToast();

  const handleSaveCurrentLocation = () => {
    setIsGettingLocation(true);
    if (!navigator.geolocation) {
      toast({
        variant: "destructive",
        title: "Geolocation not supported",
        description: "Your browser does not support geolocation.",
      });
      setIsGettingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setNewLocationCoords({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setIsNameLocationDialogOpen(true);
        setIsGettingLocation(false);
      },
      () => {
        toast({
          variant: "destructive",
          title: "Unable to retrieve your location",
          description: "Please ensure location services are enabled in your browser.",
        });
        setIsGettingLocation(false);
      }
    );
  };
  
  const handleNameAndSaveLocation = () => {
    if(locationName.trim() && newLocationCoords) {
        onAddLocation({ name: locationName, ...newLocationCoords });
        toast({
            title: "Location Saved!",
            description: `"${locationName}" has been added to your saved locations.`,
        });
        setLocationName("");
        setNewLocationCoords(null);
        setIsNameLocationDialogOpen(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Save New Location</CardTitle>
          <CardDescription>
            Save your current location to easily add it to tasks later.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleSaveCurrentLocation} disabled={isGettingLocation}>
            {isGettingLocation ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Save Current Location
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Saved Locations</CardTitle>
          <CardDescription>
            Your saved geographical spots for quick access.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {locations.length > 0 ? (
            <ul className="space-y-3">
              {locations.map((location) => (
                <li
                  key={location.id}
                  className="flex items-center justify-between rounded-lg border p-4 animate-in fade-in-0"
                >
                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-primary" />
                    <span className="font-medium">{location.name}</span>
                  </div>
                  <a
                    href={`https://www.google.com/maps?q=${location.latitude},${location.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button variant="outline" size="sm">
                      View on Map
                    </Button>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center text-muted-foreground py-8">
              <p>You haven't saved any locations yet.</p>
            </div>
          )}
        </CardContent>
      </Card>
      
      <Dialog open={isNamelocationDialogOpen} onOpenChange={setIsNameLocationDialogOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Name your location</DialogTitle>
            </DialogHeader>
            <div className="py-4">
                <Input 
                    placeholder="e.g., Home, Office, Favorite Cafe"
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                />
            </div>
            <DialogFooter>
                <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button onClick={handleNameAndSaveLocation} disabled={!locationName.trim()}>Save Location</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
