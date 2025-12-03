import React from 'react';
import { User, Mail, Camera } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ProfileSettings = () => {
    const { user, updateProfile, updatePassword } = useAuth();
    const [username, setUsername] = React.useState(user?.username || '');
    const [isLoading, setIsLoading] = React.useState(false);

    // Password state
    const [password, setPassword] = React.useState('');
    const [confirmPassword, setConfirmPassword] = React.useState('');
    const [isPasswordLoading, setIsPasswordLoading] = React.useState(false);

    const handleSaveProfile = async () => {
        setIsLoading(true);
        try {
            await updateProfile({ username });
            alert('Profile updated successfully');
        } catch (error) {
            console.error(error);
            alert('Failed to update profile');
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdatePassword = async () => {
        if (password !== confirmPassword) {
            alert("Passwords don't match");
            return;
        }
        if (password.length < 6) {
            alert("Password must be at least 6 characters");
            return;
        }

        setIsPasswordLoading(true);
        try {
            await updatePassword(password);
            alert('Password updated successfully');
            setPassword('');
            setConfirmPassword('');
        } catch (error) {
            console.error(error);
            alert('Failed to update password');
        } finally {
            setIsPasswordLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            {/* Profile Section */}
            <div className="space-y-6">
                <div className="flex items-center gap-6">
                    <div className="relative">
                        <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary text-4xl font-bold">
                            {user?.username?.charAt(0).toUpperCase()}
                        </div>
                        <button className="absolute bottom-0 right-0 p-2 bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors shadow-lg">
                            <Camera size={16} />
                        </button>
                    </div>
                    <div>
                        <h3 className="text-lg font-medium">{user?.username}</h3>
                        <p className="text-sm text-muted-foreground capitalize">{user?.role}</p>
                    </div>
                </div>

                <div className="grid gap-4 max-w-xl">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Username</label>
                        <div className="relative">
                            <User className="absolute left-3 top-3 text-muted-foreground w-4 h-4" />
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full bg-background border border-border rounded-lg pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-3 text-muted-foreground w-4 h-4" />
                            <input
                                type="email"
                                defaultValue={user?.email}
                                disabled
                                className="w-full bg-muted border border-border rounded-lg pl-10 pr-4 py-2.5 outline-none text-muted-foreground cursor-not-allowed"
                            />
                        </div>
                    </div>

                    <div className="pt-2">
                        <button
                            onClick={handleSaveProfile}
                            disabled={isLoading}
                            className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
                        >
                            {isLoading ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </div>
            </div>

            <div className="border-t border-border my-6"></div>

            {/* Password Section */}
            <div className="space-y-4 max-w-xl">
                <h3 className="text-lg font-medium">Change Password</h3>
                <div className="space-y-2">
                    <label className="text-sm font-medium">New Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-background border border-border rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        placeholder="••••••••"
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-medium">Confirm New Password</label>
                    <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full bg-background border border-border rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        placeholder="••••••••"
                    />
                </div>
                <div className="pt-2">
                    <button
                        onClick={handleUpdatePassword}
                        disabled={isPasswordLoading || !password}
                        className="bg-secondary text-secondary-foreground px-4 py-2 rounded-lg hover:bg-secondary/80 transition-colors disabled:opacity-50"
                    >
                        {isPasswordLoading ? 'Updating...' : 'Update Password'}
                    </button>
                </div>
            </div>
        </div>
    );
};


export default ProfileSettings;
