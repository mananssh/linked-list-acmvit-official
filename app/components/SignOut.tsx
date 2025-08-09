import { signOutAction } from "@/lib/actions/signout"

export function SignOut() {
    return (
        <form action={signOutAction}>
            <button className="border-2 bg-black px-4 py-2 fixed bottom-2 right-2 cursor-pointer rounded-md" type="submit">Sign Out</button>
        </form>
    )
}