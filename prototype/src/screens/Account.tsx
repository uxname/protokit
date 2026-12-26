import { Navigate } from "@tanstack/react-router";
import { Trash2, Upload, WifiOff } from "lucide-react";
import { type ChangeEvent, type FC, useRef, useState } from "react";
import { toast } from "sonner";
import { useMutation } from "urql";
import { AppShell } from "@/components/AppShell";
import {
  AccountControls,
  AccountError,
  UserAvatar,
  useMe,
} from "@/components/account";
import { SetPhotoDocument } from "@/generated/graphql";
import { errorText, t, useWorld } from "@/kit";
import { Alert, AlertDescription } from "@/ui/alert";
import { Button } from "@/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/ui/dialog";
import { Skeleton } from "@/ui/skeleton";
import { Spinner } from "@/ui/spinner";

/** A small square copy of the picked file, so the browser's storage holds it. */
const shrink = async (file: File): Promise<string> => {
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  canvas
    .getContext("2d")!
    .drawImage(
      image,
      (image.width - side) / 2,
      (image.height - side) / 2,
      side,
      side,
      0,
      0,
      256,
      256,
    );
  return canvas.toDataURL("image/webp");
};

export const Account: FC = () => {
  const { me, unknown, error } = useMe();
  const online = useWorld((s) => s.online);
  const [{ fetching }, setPhoto] = useMutation(SetPhotoDocument);
  const [confirm, setConfirm] = useState(false);
  const file = useRef<HTMLInputElement>(null);

  if (!unknown && !me) return <Navigate to="/sign-in" replace />;

  const save = async (photo: string | null, done: string) => {
    const result = await setPhoto({ photo });
    if (result.error) return void toast.error(errorText(result.error));
    setConfirm(false);
    toast.success(done);
  };

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    e.target.value = "";
    if (!picked) return;
    const photo = await shrink(picked).catch(() => null);
    if (!photo)
      return void toast.error("Couldn't read that file. Choose a picture.");
    await save(photo, "Photo saved.");
  };

  return (
    <AppShell actions={<AccountControls />}>
      <div className="flex flex-1 flex-col gap-4 bg-muted px-6 py-10">
        <AccountError />
        <Card className="mx-auto w-full max-w-md text-center">
          <CardHeader>
            <CardTitle className="text-xl">
              <h1>Your profile</h1>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            {me ? (
              <>
                <UserAvatar me={me} className="size-24" />
                <div className="w-full min-w-0">
                  <p className="truncate font-medium">{me.name}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {me.email}
                  </p>
                </div>
                {!online && (
                  <Alert className="text-left">
                    <WifiOff />
                    <AlertDescription>
                      You're offline. Connect to change your photo.
                    </AlertDescription>
                  </Alert>
                )}
                <input
                  ref={file}
                  type="file"
                  accept="image/*"
                  aria-label="Photo file"
                  className="hidden"
                  onChange={pick}
                />
                <div className="flex flex-wrap justify-center gap-2">
                  <Button
                    disabled={!online || fetching}
                    onClick={() => file.current?.click()}
                  >
                    {fetching && !confirm ? <Spinner /> : <Upload />} Upload
                    photo
                  </Button>
                  {me.photo && (
                    <Button
                      variant="outline"
                      disabled={!online || fetching}
                      onClick={() => setConfirm(true)}
                    >
                      <Trash2 /> Remove photo
                    </Button>
                  )}
                </div>
              </>
            ) : (
              !error && (
                <div aria-busy className="flex flex-col items-center gap-4">
                  <span role="status" className="sr-only">
                    {t.loading}
                  </span>
                  <Skeleton className="size-24 rounded-full" />
                  <Skeleton className="h-10 w-48" />
                  <Skeleton className="h-9 w-32" />
                </div>
              )
            )}
          </CardContent>
        </Card>
      </div>
      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove photo?</DialogTitle>
            <DialogDescription>
              {me?.picture
                ? "The picture from your sign-in account will be shown instead."
                : "Your initials will be shown instead."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(false)}>
              {t.cancel}
            </Button>
            <Button
              variant="destructive"
              disabled={!online || fetching}
              onClick={() => save(null, "Photo removed.")}
            >
              {fetching && <Spinner />} Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
};
