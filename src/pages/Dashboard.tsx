import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

type Property = {
  id: string;
  ownerEmail: string;
  title: string;
  price?: string;
  description?: string;
  images?: string[]; // data URLs
  videos?: string[]; // object URLs or data URLs
  createdAt: string;
};

const Dashboard: React.FC = () => {
  const { auth } = useAuth();
  const userEmail = auth.user?.email ?? "guest";

  const [properties, setProperties] = useState<Property[]>([]);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [videos, setVideos] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("mock_properties");
      const all = raw ? (JSON.parse(raw) as Property[]) : [];
      const mine = all.filter((p) => p.ownerEmail === userEmail);
      setProperties(mine);
    } catch (err) {
      setProperties([]);
    }
  }, [userEmail]);

  const persistAll = (all: Property[]) => {
    localStorage.setItem("mock_properties", JSON.stringify(all));
  };

  const handleImageFiles = (files: FileList | null) => {
    if (!files) return;
    const arr = Array.from(files);
    arr.forEach((f) => {
      const reader = new FileReader();
      reader.onload = () => {
        setImages((prev) => [...prev, String(reader.result)]);
      };
      reader.readAsDataURL(f);
    });
  };

  const MAX_VIDEO_SIZE = 10 * 1024 * 1024; // 10MB per video

  const handleVideoFiles = (files: FileList | null) => {
    if (!files) return;
    const arr = Array.from(files);
    arr.forEach((f) => {
      if (f.size > MAX_VIDEO_SIZE) {
        toast.error(`${f.name} is too large. Max 10MB per video.`);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setVideos((prev) => [...prev, String(reader.result)]);
      };
      reader.readAsDataURL(f);
    });
  };

  const resetForm = () => {
    setTitle("");
    setPrice("");
    setDescription("");
    setImages([]);
    setVideos([]);
    setEditingId(null);
  };

  const saveProperty = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!title.trim()) {
      toast.error("Please provide a title");
      return;
    }
    const raw = localStorage.getItem("mock_properties");
    const all = raw ? (JSON.parse(raw) as Property[]) : [];

    if (editingId) {
      const updated = all.map((p) =>
        p.id === editingId
          ? { ...p, title: title.trim(), price: price.trim(), description: description.trim(), images, videos }
          : p,
      );
      persistAll(updated);
      setProperties(updated.filter((p) => p.ownerEmail === userEmail));
      toast.success("Property updated");
    } else {
      const newProp: Property = {
        id: `prop-${Date.now().toString(36)}`,
        ownerEmail: userEmail,
        title: title.trim(),
        price: price.trim(),
        description: description.trim(),
        images,
        videos,
        createdAt: new Date().toISOString(),
      };
      const updated = [newProp, ...all];
      persistAll(updated);
      setProperties(updated.filter((p) => p.ownerEmail === userEmail));
      toast.success("Property saved");
    }
    resetForm();
  };

  const handleEdit = (p: Property) => {
    setEditingId(p.id);
    setTitle(p.title);
    setPrice(p.price || "");
    setDescription(p.description || "");
    setImages(p.images || []);
    setVideos(p.videos || []);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = (id: string) => {
    if (!confirm("Delete this property?")) return;
    const raw = localStorage.getItem("mock_properties");
    const all = raw ? (JSON.parse(raw) as Property[]) : [];
    const updated = all.filter((p) => p.id !== id);
    persistAll(updated);
    setProperties(updated.filter((p) => p.ownerEmail === userEmail));
    toast.success("Property removed");
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Personal Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={saveProperty} className="space-y-4">
            <div>
              <Label>Title</Label>
              <Input value={title} onChange={(e) => setTitle((e.target as HTMLInputElement).value)} />
            </div>
            <div>
              <Label>Price</Label>
              <Input value={price} onChange={(e) => setPrice((e.target as HTMLInputElement).value)} />
            </div>
            <div>
              <Label>Description</Label>
              <textarea className="w-full p-2 border rounded" value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div>
              <Label>Images</Label>
              <Input type="file" accept="image/*" multiple onChange={(e) => handleImageFiles((e.target as HTMLInputElement).files)} />
              <div className="flex gap-2 mt-2 flex-wrap">
                {images.map((src, idx) => (
                  <img key={idx} src={src} alt={`img-${idx}`} className="h-24 w-32 object-cover rounded" />
                ))}
              </div>
            </div>
            <div>
              <Label>Videos</Label>
              <Input type="file" accept="video/*" multiple onChange={(e) => handleVideoFiles((e.target as HTMLInputElement).files)} />
              <div className="flex gap-2 mt-2 flex-wrap">
                {videos.map((src, idx) => (
                  <video key={idx} src={src} controls className="h-28 w-48 rounded" />
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" className="flex-1">{editingId ? "Update Property" : "Save Property"}</Button>
              <Button type="button" variant="ghost" onClick={resetForm}>Clear</Button>
            </div>
          </form>

          <div className="mt-6">
            <h3 className="text-lg font-semibold">Your Properties</h3>
            <div className="mt-4 space-y-4">
              {properties.length === 0 && <div className="text-muted-foreground">No properties yet.</div>}
              {properties.map((p) => (
                <div key={p.id} className="p-4 border rounded-md flex items-start gap-4">
                  <div className="w-28 h-20 bg-gray-100 flex items-center justify-center rounded overflow-hidden">
                    {p.images && p.images[0] ? <img src={p.images[0]} alt={p.title} className="w-full h-full object-cover" /> : <span className="text-sm">No image</span>}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold">{p.title}</div>
                    <div className="text-sm text-muted-foreground">{p.price}</div>
                    <div className="text-sm mt-2">{p.description}</div>
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" onClick={() => handleEdit(p)}>Edit</Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDelete(p.id)}>Delete</Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
