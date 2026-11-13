.class public final Lcom/meridian/shell/n;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnTouchListener;


# instance fields
.field public a:F

.field public b:F

.field public c:I

.field public d:I

.field public e:Z

.field public final synthetic f:Landroid/view/WindowManager$LayoutParams;

.field public final synthetic g:Lcom/meridian/shell/GameBubbleService;


# direct methods
.method public constructor <init>(Lcom/meridian/shell/GameBubbleService;Landroid/view/WindowManager$LayoutParams;)V
    .locals 0

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/meridian/shell/n;->g:Lcom/meridian/shell/GameBubbleService;

    iput-object p2, p0, Lcom/meridian/shell/n;->f:Landroid/view/WindowManager$LayoutParams;

    return-void
.end method


# virtual methods
.method public final onTouch(Landroid/view/View;Landroid/view/MotionEvent;)Z
    .locals 11

    invoke-virtual {p2}, Landroid/view/MotionEvent;->getAction()I

    move-result p1

    iget-object v0, p0, Lcom/meridian/shell/n;->f:Landroid/view/WindowManager$LayoutParams;

    const/4 v1, 0x0

    const/4 v2, 0x1

    if-nez p1, :cond_0

    invoke-virtual {p2}, Landroid/view/MotionEvent;->getRawX()F

    move-result p1

    iput p1, p0, Lcom/meridian/shell/n;->a:F

    invoke-virtual {p2}, Landroid/view/MotionEvent;->getRawY()F

    move-result p1

    iput p1, p0, Lcom/meridian/shell/n;->b:F

    iget p1, v0, Landroid/view/WindowManager$LayoutParams;->x:I

    iput p1, p0, Lcom/meridian/shell/n;->c:I

    iget p1, v0, Landroid/view/WindowManager$LayoutParams;->y:I

    iput p1, p0, Lcom/meridian/shell/n;->d:I

    iput-boolean v1, p0, Lcom/meridian/shell/n;->e:Z

    return v2

    :cond_0
    invoke-virtual {p2}, Landroid/view/MotionEvent;->getAction()I

    move-result p1

    const/4 v3, 0x2

    iget-object v4, p0, Lcom/meridian/shell/n;->g:Lcom/meridian/shell/GameBubbleService;

    const/16 v5, 0xc

    if-ne p1, v3, :cond_2

    iget p1, p0, Lcom/meridian/shell/n;->c:I

    invoke-virtual {p2}, Landroid/view/MotionEvent;->getRawX()F

    move-result v1

    iget v3, p0, Lcom/meridian/shell/n;->a:F

    sub-float/2addr v1, v3

    float-to-int v1, v1

    add-int/2addr p1, v1

    iget v1, p0, Lcom/meridian/shell/n;->d:I

    invoke-virtual {p2}, Landroid/view/MotionEvent;->getRawY()F

    move-result p2

    iget v3, p0, Lcom/meridian/shell/n;->b:F

    sub-float/2addr p2, v3

    float-to-int p2, p2

    add-int/2addr v1, p2

    iget p2, p0, Lcom/meridian/shell/n;->c:I

    sub-int p2, p1, p2

    invoke-static {p2}, Ljava/lang/Math;->abs(I)I

    move-result p2

    iget v3, p0, Lcom/meridian/shell/n;->d:I

    sub-int v3, v1, v3

    invoke-static {v3}, Ljava/lang/Math;->abs(I)I

    move-result v3

    add-int/2addr v3, p2

    if-le v3, v5, :cond_1

    iput-boolean v2, p0, Lcom/meridian/shell/n;->e:Z

    :cond_1
    iput p1, v0, Landroid/view/WindowManager$LayoutParams;->x:I

    iput v1, v0, Landroid/view/WindowManager$LayoutParams;->y:I

    iget-object p1, v4, Lcom/meridian/shell/GameBubbleService;->a:Landroid/view/WindowManager;

    iget-object p2, v4, Lcom/meridian/shell/GameBubbleService;->b:Landroid/widget/Button;

    invoke-interface {p1, p2, v0}, Landroid/view/ViewManager;->updateViewLayout(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    return v2

    :cond_2
    invoke-virtual {p2}, Landroid/view/MotionEvent;->getAction()I

    move-result p1

    if-ne p1, v2, :cond_4

    iget-boolean p1, p0, Lcom/meridian/shell/n;->e:Z

    if-nez p1, :cond_4

    iget-object p1, v4, Lcom/meridian/shell/GameBubbleService;->c:Landroid/widget/LinearLayout;

    if-eqz p1, :cond_3

    invoke-virtual {v4}, Lcom/meridian/shell/GameBubbleService;->b()V

    goto/16 :goto_0

    :cond_3
    new-instance p1, Landroid/widget/LinearLayout;

    invoke-direct {p1, v4}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    invoke-virtual {p1, v2}, Landroid/widget/LinearLayout;->setOrientation(I)V

    const/16 p2, 0x1c

    const/16 v0, 0x18

    invoke-virtual {p1, p2, v0, p2, v0}, Landroid/view/View;->setPadding(IIII)V

    const p2, -0x11efede8

    invoke-virtual {p1, p2}, Landroid/view/View;->setBackgroundColor(I)V

    new-instance p2, Landroid/widget/TextView;

    invoke-direct {p2, v4}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    new-instance v0, Ljava/lang/StringBuilder;

    const-string v3, "Game \u00b7 "

    invoke-direct {v0, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    iget-object v3, v4, Lcom/meridian/shell/GameBubbleService;->d:Ljava/lang/String;

    invoke-virtual {v0, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p2, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const v0, -0xd0c0b

    invoke-virtual {p2, v0}, Landroid/widget/TextView;->setTextColor(I)V

    invoke-virtual {p2, v1, v1, v1, v5}, Landroid/widget/TextView;->setPadding(IIII)V

    invoke-virtual {p1, p2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    new-instance p2, Landroid/widget/TextView;

    invoke-direct {p2, v4}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    const/16 v0, 0x50

    invoke-virtual {p2, v0}, Landroid/view/View;->setId(I)V

    const v0, -0x1ee271

    invoke-virtual {p2, v0}, Landroid/widget/TextView;->setTextColor(I)V

    const/high16 v0, 0x41600000    # 14.0f

    invoke-virtual {p2, v0}, Landroid/widget/TextView;->setTextSize(F)V

    const/16 v0, 0x8

    invoke-virtual {p2, v1, v1, v1, v0}, Landroid/widget/TextView;->setPadding(IIII)V

    invoke-virtual {p1, p2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    new-instance p2, Landroid/widget/TextView;

    invoke-direct {p2, v4}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    const/16 v3, 0x51

    invoke-virtual {p2, v3}, Landroid/view/View;->setId(I)V

    const v3, -0x4f4b40

    invoke-virtual {p2, v3}, Landroid/widget/TextView;->setTextColor(I)V

    const/high16 v3, 0x41400000    # 12.0f

    invoke-virtual {p2, v3}, Landroid/widget/TextView;->setTextSize(F)V

    invoke-virtual {p1, p2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    new-instance p2, Landroid/widget/Button;

    invoke-direct {p2, v4}, Landroid/widget/Button;-><init>(Landroid/content/Context;)V

    const-string v3, "DND toggle"

    invoke-virtual {p2, v3}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    new-instance v3, Lcom/meridian/shell/o;

    const/4 v5, 0x0

    invoke-direct {v3, v4, v5}, Lcom/meridian/shell/o;-><init>(Lcom/meridian/shell/GameBubbleService;I)V

    invoke-virtual {p2, v3}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    invoke-virtual {p1, p2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    new-instance p2, Landroid/widget/Button;

    invoke-direct {p2, v4}, Landroid/widget/Button;-><init>(Landroid/content/Context;)V

    const-string v3, "Refresh-rate guide"

    invoke-virtual {p2, v3}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    new-instance v3, Lcom/meridian/shell/o;

    const/4 v5, 0x1

    invoke-direct {v3, v4, v5}, Lcom/meridian/shell/o;-><init>(Lcom/meridian/shell/GameBubbleService;I)V

    invoke-virtual {p2, v3}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    invoke-virtual {p1, p2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    new-instance p2, Landroid/widget/TextView;

    invoke-direct {p2, v4}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    const v3, -0x74685a

    invoke-virtual {p2, v3}, Landroid/widget/TextView;->setTextColor(I)V

    const/high16 v3, 0x41300000    # 11.0f

    invoke-virtual {p2, v3}, Landroid/widget/TextView;->setTextSize(F)V

    invoke-virtual {p2, v1, v1, v1, v0}, Landroid/widget/TextView;->setPadding(IIII)V

    const-string v0, "Without Meridian Core or Shizuku: shows Display Hz only. Dev options \u2192 Show refresh rate is the system overlay (not game FPS)."

    invoke-virtual {p2, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    invoke-virtual {p1, p2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    new-instance p2, Landroid/widget/Button;

    invoke-direct {p2, v4}, Landroid/widget/Button;-><init>(Landroid/content/Context;)V

    const-string v0, "Run kill list"

    invoke-virtual {p2, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    new-instance v0, Lcom/meridian/shell/o;

    const/4 v1, 0x2

    invoke-direct {v0, v4, v1}, Lcom/meridian/shell/o;-><init>(Lcom/meridian/shell/GameBubbleService;I)V

    invoke-virtual {p2, v0}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    invoke-virtual {p1, p2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    new-instance p2, Landroid/widget/Button;

    invoke-direct {p2, v4}, Landroid/widget/Button;-><init>(Landroid/content/Context;)V

    const-string v0, "Close"

    invoke-virtual {p2, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    new-instance v0, Lcom/meridian/shell/o;

    const/4 v1, 0x3

    invoke-direct {v0, v4, v1}, Lcom/meridian/shell/o;-><init>(Lcom/meridian/shell/GameBubbleService;I)V

    invoke-virtual {p2, v0}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    invoke-virtual {p1, p2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    iput-object p1, v4, Lcom/meridian/shell/GameBubbleService;->c:Landroid/widget/LinearLayout;

    new-instance p1, Landroid/view/WindowManager$LayoutParams;

    const/4 v7, -0x2

    const/16 v9, 0x108

    const/4 v6, -0x2

    const/16 v8, 0x7f6

    const/4 v10, -0x3

    move-object v5, p1

    invoke-direct/range {v5 .. v10}, Landroid/view/WindowManager$LayoutParams;-><init>(IIIII)V

    const p2, 0x800033

    iput p2, p1, Landroid/view/WindowManager$LayoutParams;->gravity:I

    const/16 p2, 0x28

    iput p2, p1, Landroid/view/WindowManager$LayoutParams;->x:I

    const/16 p2, 0x140

    iput p2, p1, Landroid/view/WindowManager$LayoutParams;->y:I

    iget-object p2, v4, Lcom/meridian/shell/GameBubbleService;->a:Landroid/view/WindowManager;

    iget-object v0, v4, Lcom/meridian/shell/GameBubbleService;->c:Landroid/widget/LinearLayout;

    invoke-interface {p2, v0, p1}, Landroid/view/ViewManager;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    invoke-virtual {v4}, Lcom/meridian/shell/GameBubbleService;->c()V

    :cond_4
    :goto_0
    return v2
.end method
