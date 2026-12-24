#include "weigh_in.h"

#include <cstdio>
#include <vector>

static int failures = 0;
#define CHECK(what, cond) \
  do { if (!(cond)) { ++failures; std::printf("FAIL %s (line %d)\n", what, __LINE__); } } while (0)

using Ints = std::vector<int>;

static Ints drain(Outbox<int, 3> &box, int failOn = -1) {
  Ints sent;
  box.flush([&](int v) {
    if (v == failOn) return false;
    sent.push_back(v);
    return true;
  });
  return sent;
}

int main() {
  {
    WeighIn w;
    CHECK("first result is new", w.isNewWeight(93700));
    CHECK("repeated result frame is not", !w.isNewWeight(93700));
    w.onMeasuring(93650);
    CHECK("wobble while standing does not repeat it", !w.isNewWeight(93700));
    w.onMeasuring(0);  // stepped off
    CHECK("next weigh-in with the same weight counts", w.isNewWeight(93700));
  }
  {
    WeighIn w;
    w.isNewWeight(93700);
    w.reset();  // scale switched off and reconnected
    CHECK("same weight counts after a reconnect", w.isNewWeight(93700));
  }
  {
    WeighIn w;
    w.isNewWeight(93700);
    CHECK("impedance is new", w.isNewImpedance(597));
    CHECK("repeated impedance frame is not", !w.isNewImpedance(597));
    w.onMeasuring(0);
    w.isNewWeight(93700);
    CHECK("same impedance counts for the next weigh-in", w.isNewImpedance(597));
  }
  {
    Outbox<int, 3> box;
    box.push(1);
    box.push(2);
    CHECK("offline: nothing sent, nothing lost", drain(box, 1).empty() && box.size() == 2);
    CHECK("sent in order once online", (drain(box) == Ints{1, 2}) && box.empty());
    for (int i = 1; i <= 5; ++i) box.push(i);
    CHECK("full: oldest readings give way", (drain(box) == Ints{3, 4, 5}));
    box.push(6);
    box.push(7);
    CHECK("stops at a failed send", (drain(box, 7) == Ints{6}) && box.size() == 1);
    CHECK("and retries it later", (drain(box) == Ints{7}));
  }
  if (failures == 0) std::printf("weigh_in_test: ok\n");
  return failures != 0;
}
