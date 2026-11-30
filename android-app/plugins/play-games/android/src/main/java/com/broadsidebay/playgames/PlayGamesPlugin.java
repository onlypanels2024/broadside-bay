package com.broadsidebay.playgames;

import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.games.GamesSignInClient;
import com.google.android.gms.games.PlayGames;
import com.google.android.gms.games.PlayGamesSdk;

/**
 * Broadside Bay's own small Google Play Games add-on (Play Games Services v2).
 * It only does what the game needs: sign in, unlock achievements, post leaderboard scores,
 * and open Google's own achievements and leaderboards screens.
 * If no Play Games project ID is set in play_games_ids.xml, everything is switched off.
 */
@CapacitorPlugin(name = "PlayGames")
public class PlayGamesPlugin extends Plugin {
    private boolean on = false;

    @Override
    public void load() {
        String id = getContext().getString(R.string.game_services_project_id);
        if (id == null || id.trim().isEmpty()) return;
        try {
            PlayGamesSdk.initialize(getContext());
            on = true;
        } catch (Exception e) {
            on = false;
        }
    }

    private boolean ready(PluginCall call) {
        if (on && getActivity() != null) return true;
        call.reject("Play Games is not set up in this build");
        return false;
    }

    private void answer(PluginCall call, boolean signedIn) {
        JSObject r = new JSObject();
        r.put("signedIn", signedIn);
        call.resolve(r);
    }

    /** Is the player signed in to Play Games? interactive=true shows Google's sign-in if not (Android signs most players in by itself). */
    @PluginMethod
    public void signIn(PluginCall call) {
        if (!ready(call)) return;
        final boolean interactive = Boolean.TRUE.equals(call.getBoolean("interactive", false));
        final GamesSignInClient c = PlayGames.getGamesSignInClient(getActivity());
        c.isAuthenticated().addOnCompleteListener(t -> {
            boolean ok = t.isSuccessful() && t.getResult() != null && t.getResult().isAuthenticated();
            if (ok || !interactive) { answer(call, ok); return; }
            c.signIn().addOnCompleteListener(t2 -> answer(call, t2.isSuccessful() && t2.getResult() != null && t2.getResult().isAuthenticated()));
        });
    }

    /** Unlock one achievement (unlocking one that is already unlocked does nothing). */
    @PluginMethod
    public void unlock(PluginCall call) {
        if (!ready(call)) return;
        String id = call.getString("id");
        if (id == null || id.isEmpty()) { call.reject("no achievement id"); return; }
        PlayGames.getAchievementsClient(getActivity()).unlock(id);
        call.resolve();
    }

    /** Post a score to one leaderboard (Google keeps each player's best). */
    @PluginMethod
    public void submitScore(PluginCall call) {
        if (!ready(call)) return;
        String id = call.getString("id");
        Double score = call.getDouble("score");
        if (id == null || id.isEmpty() || score == null || score < 0) { call.reject("bad leaderboard score"); return; }
        PlayGames.getLeaderboardsClient(getActivity()).submitScore(id, (long) Math.floor(score));
        call.resolve();
    }

    /** Open Google's achievements screen. */
    @PluginMethod
    public void showAchievements(PluginCall call) {
        if (!ready(call)) return;
        PlayGames.getAchievementsClient(getActivity()).getAchievementsIntent()
            .addOnSuccessListener(i -> { open(i); call.resolve(); })
            .addOnFailureListener(e -> call.reject("could not open achievements"));
    }

    /** Open Google's leaderboards screen (all of the game's leaderboards). */
    @PluginMethod
    public void showLeaderboards(PluginCall call) {
        if (!ready(call)) return;
        PlayGames.getLeaderboardsClient(getActivity()).getAllLeaderboardsIntent()
            .addOnSuccessListener(i -> { open(i); call.resolve(); })
            .addOnFailureListener(e -> call.reject("could not open leaderboards"));
    }

    private void open(Intent i) {
        getActivity().startActivityForResult(i, 9004);
    }
}
