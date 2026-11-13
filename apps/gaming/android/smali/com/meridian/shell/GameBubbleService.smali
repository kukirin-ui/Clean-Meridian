.class public final Lcom/meridian/shell/GameBubbleService;
.super Landroid/app/Service;
.source "SourceFile"


# static fields
.field public static final synthetic h:I


# instance fields
.field public a:Landroid/view/WindowManager;

.field public b:Landroid/widget/Button;

.field public c:Landroid/widget/LinearLayout;

.field public d:Ljava/lang/String;

.field public e:Ljava/lang/String;

.field public final f:Landroid/os/Handler;

.field public final g:Lcom/meridian/shell/m;


# direct methods
.method public constructor <init>()V
    .locals 2

    invoke-direct {p0}, Landroid/app/Service;-><init>()V

    const-string v0, ""

    iput-object v0, p0, Lcom/meridian/shell/GameBubbleService;->d:Ljava/lang/String;

    iput-object v0, p0, Lcom/meridian/shell/GameBubbleService;->e:Ljava/lang/String;

    new-instance v0, Landroid/os/Handler;

    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v1

    invoke-direct {v0, v1}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V

    iput-object v0, p0, Lcom/meridian/shell/GameBubbleService;->f:Landroid/os/Handler;

    new-instance v0, Lcom/meridian/shell/m;

    const/4 v1, 0x0

    invoke-direct {v0, p0, v1}, Lcom/meridian/shell/m;-><init>(Ljava/lang/Object;I)V

    iput-object v0, p0, Lcom/meridian/shell/GameBubbleService;->g:Lcom/meridian/shell/m;

    return-void
.end method


# virtual methods
.method public final a()V
    .locals 2

    iget-object v0, p0, Lcom/meridian/shell/GameBubbleService;->f:Landroid/os/Handler;

    iget-object v1, p0, Lcom/meridian/shell/GameBubbleService;->g:Lcom/meridian/shell/m;

    invoke-virtual {v0, v1}, Landroid/os/Handler;->removeCallbacks(Ljava/lang/Runnable;)V

    invoke-virtual {p0}, Lcom/meridian/shell/GameBubbleService;->b()V

    iget-object v0, p0, Lcom/meridian/shell/GameBubbleService;->b:Landroid/widget/Button;

    if-eqz v0, :cond_0

    iget-object v1, p0, Lcom/meridian/shell/GameBubbleService;->a:Landroid/view/WindowManager;

    if-eqz v1, :cond_0

    :try_start_0
    invoke-interface {v1, v0}, Landroid/view/ViewManager;->removeView(Landroid/view/View;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    :cond_0
    const/4 v0, 0x0

    iput-object v0, p0, Lcom/meridian/shell/GameBubbleService;->b:Landroid/widget/Button;

    const-string v0, ""

    iput-object v0, p0, Lcom/meridian/shell/GameBubbleService;->e:Ljava/lang/String;

    return-void
.end method

.method public final b()V
    .locals 2

    iget-object v0, p0, Lcom/meridian/shell/GameBubbleService;->c:Landroid/widget/LinearLayout;

    if-eqz v0, :cond_0

    iget-object v1, p0, Lcom/meridian/shell/GameBubbleService;->a:Landroid/view/WindowManager;

    if-eqz v1, :cond_0

    :try_start_0
    invoke-interface {v1, v0}, Landroid/view/ViewManager;->removeView(Landroid/view/View;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    :catch_0
    :cond_0
    const/4 v0, 0x0

    iput-object v0, p0, Lcom/meridian/shell/GameBubbleService;->c:Landroid/widget/LinearLayout;

    return-void
.end method

.method public final c()V
    .locals 6

    const-string v0, "\u2014"

    const-string v1, "Kill list: "

    iget-object v2, p0, Lcom/meridian/shell/GameBubbleService;->c:Landroid/widget/LinearLayout;

    if-nez v2, :cond_0

    return-void

    :cond_0
    const/16 v3, 0x50

    invoke-virtual {v2, v3}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v2

    check-cast v2, Landroid/widget/TextView;

    if-eqz v2, :cond_3

    iget-object v3, p0, Lcom/meridian/shell/GameBubbleService;->e:Ljava/lang/String;

    invoke-virtual {v3}, Ljava/lang/String;->length()I

    move-result v3

    if-nez v3, :cond_2

    invoke-static {}, Lcom/meridian/shell/b;->a()Z

    move-result v3

    if-eqz v3, :cond_1

    const-string v3, "FPS \u2026"

    goto :goto_0

    :cond_1
    const-string v3, "FPS needs Core or Shizuku"

    goto :goto_0

    :cond_2
    iget-object v3, p0, Lcom/meridian/shell/GameBubbleService;->e:Ljava/lang/String;

    :goto_0
    invoke-virtual {v2, v3}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    :cond_3
    iget-object v2, p0, Lcom/meridian/shell/GameBubbleService;->c:Landroid/widget/LinearLayout;

    const/16 v3, 0x51

    invoke-virtual {v2, v3}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v2

    check-cast v2, Landroid/widget/TextView;

    if-nez v2, :cond_4

    return-void

    :cond_4
    :try_start_0
    new-instance v3, Lcom/meridian/shell/p;

    invoke-direct {v3, p0}, Lcom/meridian/shell/p;-><init>(Landroid/content/ContextWrapper;)V

    iget-object v4, p0, Lcom/meridian/shell/GameBubbleService;->d:Ljava/lang/String;

    invoke-virtual {v3, v4}, Lcom/meridian/shell/p;->a(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v3

    if-eqz v3, :cond_7

    const-string v4, "kill"

    invoke-virtual {v3, v4}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v4

    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    if-nez v4, :cond_5

    const/4 v1, 0x0

    goto :goto_1

    :cond_5
    invoke-virtual {v4}, Lorg/json/JSONArray;->length()I

    move-result v1

    :goto_1
    invoke-virtual {v5, v1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v1, " apps \u00b7 DND "

    invoke-virtual {v5, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v1, "dnd"

    invoke-virtual {v3, v1}, Lorg/json/JSONObject;->optBoolean(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_6

    const-string v1, "on"

    goto :goto_2

    :cond_6
    const-string v1, "off"

    :goto_2
    invoke-virtual {v5, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v2, v1}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    goto :goto_3

    :cond_7
    invoke-virtual {v2, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V
    :try_end_0
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_0} :catch_0

    goto :goto_3

    :catch_0
    invoke-virtual {v2, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    :goto_3
    return-void
.end method

.method public final onBind(Landroid/content/Intent;)Landroid/os/IBinder;
    .locals 0

    const/4 p1, 0x0

    return-object p1
.end method

.method public final onDestroy()V
    .locals 0

    invoke-virtual {p0}, Lcom/meridian/shell/GameBubbleService;->a()V

    invoke-super {p0}, Landroid/app/Service;->onDestroy()V

    return-void
.end method

.method public final onStartCommand(Landroid/content/Intent;II)I
    .locals 6

    sget-object p2, Lcom/meridian/shell/g;->a:Landroid/content/Context;

    invoke-virtual {p0}, Landroid/content/Context;->getApplicationContext()Landroid/content/Context;

    move-result-object p2

    sput-object p2, Lcom/meridian/shell/g;->a:Landroid/content/Context;

    invoke-static {}, Lcom/meridian/shell/g;->a()V

    const/4 p2, 0x2

    if-nez p1, :cond_0

    return p2

    :cond_0
    invoke-virtual {p1}, Landroid/content/Intent;->getAction()Ljava/lang/String;

    move-result-object p3

    const-string v0, "com.meridian.shell.gaming.BUBBLE_HIDE"

    invoke-virtual {v0, p3}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p3

    if-eqz p3, :cond_1

    invoke-virtual {p0}, Lcom/meridian/shell/GameBubbleService;->a()V

    invoke-virtual {p0}, Landroid/app/Service;->stopSelf()V

    return p2

    :cond_1
    const-string p2, "pkg"

    invoke-virtual {p1, p2}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    iput-object p1, p0, Lcom/meridian/shell/GameBubbleService;->d:Ljava/lang/String;

    if-nez p1, :cond_2

    const-string p1, ""

    iput-object p1, p0, Lcom/meridian/shell/GameBubbleService;->d:Ljava/lang/String;

    :cond_2
    iget-object p1, p0, Lcom/meridian/shell/GameBubbleService;->a:Landroid/view/WindowManager;

    if-nez p1, :cond_3

    const-string p1, "window"

    invoke-virtual {p0, p1}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p1

    check-cast p1, Landroid/view/WindowManager;

    iput-object p1, p0, Lcom/meridian/shell/GameBubbleService;->a:Landroid/view/WindowManager;

    :cond_3
    iget-object p1, p0, Lcom/meridian/shell/GameBubbleService;->b:Landroid/widget/Button;

    if-eqz p1, :cond_4

    goto :goto_0

    :cond_4
    new-instance p1, Landroid/widget/Button;

    invoke-direct {p1, p0}, Landroid/widget/Button;-><init>(Landroid/content/Context;)V

    const-string p2, "M"

    invoke-virtual {p1, p2}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const/high16 p2, 0x41400000    # 12.0f

    invoke-virtual {p1, p2}, Landroid/widget/TextView;->setTextSize(F)V

    const/16 p2, 0x1c

    const/16 p3, 0x14

    invoke-virtual {p1, p2, p3, p2, p3}, Landroid/view/View;->setPadding(IIII)V

    new-instance p2, Landroid/view/WindowManager$LayoutParams;

    const/4 v2, -0x2

    const/16 v4, 0x108

    const/4 v1, -0x2

    const/16 v3, 0x7f6

    const/4 v5, -0x3

    move-object v0, p2

    invoke-direct/range {v0 .. v5}, Landroid/view/WindowManager$LayoutParams;-><init>(IIIII)V

    const p3, 0x800033

    iput p3, p2, Landroid/view/WindowManager$LayoutParams;->gravity:I

    const/16 p3, 0x28

    iput p3, p2, Landroid/view/WindowManager$LayoutParams;->x:I

    const/16 p3, 0xf0

    iput p3, p2, Landroid/view/WindowManager$LayoutParams;->y:I

    new-instance p3, Lcom/meridian/shell/n;

    invoke-direct {p3, p0, p2}, Lcom/meridian/shell/n;-><init>(Lcom/meridian/shell/GameBubbleService;Landroid/view/WindowManager$LayoutParams;)V

    invoke-virtual {p1, p3}, Landroid/view/View;->setOnTouchListener(Landroid/view/View$OnTouchListener;)V

    iput-object p1, p0, Lcom/meridian/shell/GameBubbleService;->b:Landroid/widget/Button;

    iget-object p3, p0, Lcom/meridian/shell/GameBubbleService;->a:Landroid/view/WindowManager;

    invoke-interface {p3, p1, p2}, Landroid/view/ViewManager;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    :goto_0
    iget-object p1, p0, Lcom/meridian/shell/GameBubbleService;->f:Landroid/os/Handler;

    iget-object p2, p0, Lcom/meridian/shell/GameBubbleService;->g:Lcom/meridian/shell/m;

    invoke-virtual {p1, p2}, Landroid/os/Handler;->removeCallbacks(Ljava/lang/Runnable;)V

    invoke-virtual {p1, p2}, Landroid/os/Handler;->post(Ljava/lang/Runnable;)Z

    const/4 p1, 0x1

    return p1
.end method
